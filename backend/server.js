require("dotenv").config();

const express = require("express");
const cors = require("cors");
const sqlite3 = require("sqlite3").verbose();
const { v4: uuid } = require("uuid");

const {
 GoogleGenerativeAI
} = require("@google/generative-ai");


// ---------- EXPRESS ----------

const app = express();

app.use(cors());
app.use(express.json());


// ---------- GEMINI ----------

const genAI =
new GoogleGenerativeAI(
 process.env.GEMINI_API_KEY
);

const model =
genAI.getGenerativeModel({

 model:"gemini-2.0-flash"

});


// ---------- SQLITE ----------

const db =
new sqlite3.Database("db.sqlite");

db.run(`

CREATE TABLE IF NOT EXISTS embeddings(

 id TEXT,
 content TEXT,
 embedding TEXT

)

`);


// ---------- SIMPLE FREE EMBEDDING ----------
// (Hash based — works offline)

function createEmbedding(text){

 const vec = new Array(128).fill(0);

 for(let i=0;i<text.length;i++){

 vec[i%128]+=text.charCodeAt(i);

 }

 return vec;

}


// ---------- COSINE SIMILARITY ----------

function cosineSimilarity(a,b){

 let dot=0;

 let magA=0;

 let magB=0;

 for(let i=0;i<a.length;i++){

 dot+=a[i]*b[i];

 magA+=a[i]*a[i];

 magB+=b[i]*b[i];

 }

 return dot/(Math.sqrt(magA)*Math.sqrt(magB));

}


// ---------- SEED DOCS ----------

const docs=require("./docs.json");

function seedDocs(){

 db.all(

 "SELECT COUNT(*) as count FROM embeddings",

 (err,rows)=>{

 if(rows[0].count>0){

 console.log("Docs already indexed");

 return;

 }

 console.log("Seeding documents...");

 for(const doc of docs){

 const emb =
 createEmbedding(doc.content);

 db.run(

 "INSERT INTO embeddings VALUES(?,?,?)",

 [

 uuid(),

 doc.content,

 JSON.stringify(emb)

 ]

 );

 }

 console.log("Seeding done");

 });

}

seedDocs();


// ---------- CHAT API ----------

app.post("/api/chat",async(req,res)=>{

try{

const {message}=req.body;

if(!message){

return res.status(400).json({

error:"Message required"

});

}


// Query embedding

const queryEmbedding =
createEmbedding(message);

let chunks=[];


db.each(

"SELECT * FROM embeddings",

(err,row)=>{

const emb =
JSON.parse(row.embedding);

const score =
cosineSimilarity(

queryEmbedding,

emb

);

chunks.push({

content:row.content,

score

});

},

async()=>{

chunks.sort(

(a,b)=>b.score-a.score

);

const top =
chunks.slice(0,3);


if(!top.length){

return res.json({

reply:
"I do not have enough information.",

tokensUsed:0,

retrievedChunks:0

});

}


// Context

const context =
top.map(t=>t.content)
.join("\n");


// Prompt

const prompt = `

You are a helpful assistant.

Answer ONLY using context.

Context:

${context}

Question:

${message}

If answer not found say:
"I do not have enough information."

`;


// Gemini call

const result =
await model.generateContent(
prompt
);

const reply =
result.response.text();


// Response

res.json({

reply,

tokensUsed:0,

retrievedChunks:
top.length

});

});

}catch(e){

console.log(e);

res.status(500).json({

error:"Server Error"

});

}

});


// ---------- SERVER ----------

app.listen(5000,()=>{

console.log(
"Server Running on 5000"
);

});