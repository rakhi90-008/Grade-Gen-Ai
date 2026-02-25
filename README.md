Production-Grade GenAI Assistant with RAG
📌 Overview

This project implements a Production-Style Generative AI Chat Assistant using Retrieval-Augmented Generation (RAG) architecture.

The assistant answers user questions by retrieving relevant document chunks using embedding-based similarity search before generating responses using a Large Language Model API.

The system ensures:

Context grounding

Reduced hallucination

Domain-specific answers

Real embedding-based retrieval (no keyword search)

🏗 Architecture Diagram
                 +--------------------+
                 |   React Frontend   |
                 +--------------------+
                          |
                          v
                 +--------------------+
                 |   Express Backend  |
                 +--------------------+
                          |
          +---------------+----------------+
          |                                |
          v                                v
+------------------+            +------------------+
| Query Embedding  |            | SQLite Vector DB |
| Generation       |            | (Doc Embeddings) |
+------------------+            +------------------+
          |                                |
          +--------------+-----------------+
                         |
                         v
                Similarity Search
                         |
                         v
                Top 3 Relevant Chunks
                         |
                         v
                Prompt Construction
                         |
                         v
                    LLM API
                         |
                         v
                 Grounded Response
🔄 RAG Workflow Explanation

User sends a message via frontend.

Backend generates embedding for the query.

System performs cosine similarity search on stored document embeddings.

Top 3 most relevant chunks are retrieved.

Retrieved context is injected into prompt.

LLM generates a grounded response.

Assistant returns structured JSON response.

If similarity score is low → safe fallback response is returned.

🧠 Embedding Strategy

Documents stored in docs.json

Long documents are chunked (300–500 tokens recommended)

Each chunk converted into embedding vector

Embeddings stored in SQLite as JSON arrays

Query is embedded using same embedding model

Retrieval based purely on vector similarity

This ensures semantic understanding rather than keyword matching.

📏 Similarity Search Explanation

The system uses Cosine Similarity to measure semantic closeness.

Formula:

cos(θ) = (A · B) / (||A|| × ||B||)

Where:

A = Query embedding

B = Document embedding

Dot product measures alignment

Magnitude normalizes vector length

Steps:

Compute similarity score for each chunk.

Sort scores in descending order.

Retrieve Top 3 relevant chunks.

Apply similarity threshold.

If no chunk crosses threshold → fallback response.

✍ Prompt Design Reasoning

The prompt is structured to:

Force grounding in retrieved context

Prevent hallucinations

Provide fallback instruction

Example prompt structure:

You are a helpful assistant.
Answer ONLY using the context below.

Context:
{retrieved_chunks}

Question:
{user_query}

If answer not found say:
"I do not have enough information."

Design Goals:

Strict grounding

Controlled temperature (0–0.3)

Context + conversation history support

📂 Project Structure
production-rag-assistant/

backend/
 ├── server.js
 ├── docs.json
 ├── db.sqlite
 ├── .env

frontend/
 ├── src/
 │   ├── App.jsx
 │   ├── App.css

README.md
⚙ Setup Instructions
1️⃣ Backend
cd backend
npm install

Create .env file:

GEMINI_API_KEY=your_api_key    must give working Api
PORT=5000

Run server:

node server.js

Server runs at:

http://localhost:5000
2️⃣ Frontend
cd frontend
npm install
npm install react-markdown
npm run dev

Open:

<<<<<<< HEAD
http://localhost:5173
🔌 API Documentation
=======

Api key:5f254c14-795a-463a-b1c9-ac15d5ca469b

>>>>>>> af3cc44 (railway start script added)
POST /api/chat
Request
{
  "sessionId": "abc123",
  "message": "How can I reset my password?"
}
Response
{
  "reply": "Users can reset their password from Settings > Security.",
  "tokensUsed": 120,
  "retrievedChunks": 3
}
🗄 Database Schema

Table: embeddings

Column	Type	Description
id	TEXT	UUID
content	TEXT	Document chunk
embedding TEXT Vector JSON
