import {useState,useRef,useEffect} from "react";
import ReactMarkdown from "react-markdown";
import "./App.css";

export default function App(){

const [message,setMessage]=useState("");
const [chat,setChat]=useState([]);
const [loading,setLoading]=useState(false);

const bottomRef=useRef(null);

useEffect(()=>{

bottomRef.current?.scrollIntoView({
behavior:"smooth"
});

},[chat,loading]);


// NEW CHAT

const newChat=()=>{

localStorage.removeItem("sessionId");

setChat([]);

};


// SEND

const sendMessage=async()=>{

if(!message.trim()) return;

const sessionId=

localStorage.sessionId||

crypto.randomUUID();

localStorage.sessionId=sessionId;

const time=new Date().toLocaleTimeString();

setChat(prev=>[

...prev,

{
role:"user",
text:message,
time
}

]);

setLoading(true);

try{

const res=await fetch(

"http://localhost:5000/api/chat",

{

method:"POST",

headers:{

"Content-Type":"application/json"

},

body:JSON.stringify({

sessionId,
message

})

}

);

const data=await res.json();

setChat(prev=>[

...prev,

{

role:"assistant",

text:data.reply,

time:new Date().toLocaleTimeString()

}

]);

}catch{

setChat(prev=>[

...prev,

{

role:"assistant",

text:"⚠️ Server error",

time:new Date().toLocaleTimeString()

}

]);

}

setLoading(false);

setMessage("");

};


return(

<div className="main">

<div className="header">

🤖 Production GenAI Assistant

<button onClick={newChat}>

New Chat

</button>

</div>


<div className="chatBox">

{chat.map((m,i)=>(

<div

key={i}

className={

m.role==="user"

?"userRow"

:"assistantRow"

}

>

<div className="bubble">

<ReactMarkdown>

{m.text}

</ReactMarkdown>

<div className="time">

{m.time}

</div>

</div>

</div>

))}


{loading&&(

<div className="assistantRow">

<div className="bubble typing">

Typing...

</div>

</div>

)}

<div ref={bottomRef}/>

</div>


<div className="inputArea">

<input

value={message}

placeholder="Ask anything..."

onChange={(e)=>setMessage(e.target.value)}

onKeyDown={(e)=>{

if(e.key==="Enter")

sendMessage();

}}

></input>

<button onClick={sendMessage}>

Send

</button>

</div>

</div>

);

}