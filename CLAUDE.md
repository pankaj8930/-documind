# DocuMind

A web app where a user uploads PDFs, asks questions, and gets answers with page references.

## About me
I am a fresher (B.Tech CSE). I know JavaScript, Node.js, Express, React and MongoDB.
I am new to RAG. I must be able to explain every part of this project in interviews.

## Stack
- Client: React (Vite) + Tailwind CSS, in `client/`
- Server: Node.js + Express (ES modules), in `server/`
- Database: MongoDB Atlas with Atlas Vector Search
- AI: Google Gemini API for embeddings and answers. Check the current official docs for model names, SDK and limits before coding.

## How it works
1. Upload PDF -> extract text page by page
2. Split into overlapping chunks, keeping the page number
3. Embed each chunk and store it in MongoDB
4. Embed the question and retrieve the closest chunks
5. Answer only from those chunks, with page numbers. If the answer is not there, say so.

## Build order (one phase at a time)
1. Project setup and a health-check route
2. PDF upload and text extraction
3. Chunking and embeddings
4. Vector search
5. Answer generation with citations
6. React chat UI
7. Login, so users see only their own documents
8. Evaluation: 20+ test questions with expected pages; report the hit rate
9. Deployment and README

## Working rules
- Before each phase, explain the plan in simple English and wait for my OK.
- Keep code small and readable. Comment the reasoning behind non-obvious choices.
- After each phase, tell me how to test it, then ask me 3 interview questions about it.
- Keep API keys in `.env`, add `.env` to `.gitignore`, and provide `.env.example`.
- Limit upload size and file type, and handle API errors and rate limits.
- Suggest a git commit after each working phase.
- Never invent performance numbers. Measure them.
