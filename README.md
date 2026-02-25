
# Production-Grade GenAI Assistant with RAG

## Setup Backend

cd backend
npm install express cors dotenv openai sqlite3 uuid
node server.js

## Setup Frontend

cd frontend
npm install
npm start

## API

POST /api/chat

{
  "sessionId": "abc123",
  "message": "How can I reset my password?"
}
