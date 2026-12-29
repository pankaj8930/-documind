# DocuMind

Upload a PDF, ask questions about it, and get answers with page references.
If the answer is not in the PDF, the app says so.

**Live demo:** https://documind-tzu6.onrender.com/ (free hosting, so the first load can take about a minute)

## Features
- Email and password login; each user sees only their own documents
- PDF upload (up to 10 MB and 300 pages) and delete
- Answers built only from the retrieved text, with page citations
- Upload, question and login rate limits

## How it works

```
Upload:  PDF -> text per page -> overlapping chunks -> embeddings -> MongoDB
Ask:     question -> embedding -> vector search (top 5) -> Gemini -> answer + pages
```

## Stack
React (Vite), Tailwind CSS, Node.js, Express, MongoDB Atlas Vector Search,
Gemini API (`gemini-embedding-2` for embeddings, `gemini-3.5-flash-lite` for answers).

## Run locally
You need Node.js 22 or later, a MongoDB Atlas cluster and a Gemini API key.

```bash
git clone https://github.com/pankaj8930/-documind.git documind
cd documind/server
npm install
cp .env.example .env    # then fill in the values
npm run create-index    # once, to create the vector search index
npm run dev
```

In a second terminal:

```bash
cd documind/client
npm install
npm run dev             # open http://localhost:5173
```

## Environment variables (`server/.env`)
| Name | Purpose |
|---|---|
| `MONGODB_URI` | Atlas connection string |
| `GEMINI_API_KEY` | Key from Google AI Studio |
| `JWT_SECRET` | Long random text that signs login tokens |
| `PORT` | Server port (default 5000) |
| `NODE_ENV` | `production` on the host only |
| `TRUST_PROXY` | Number of proxies in front of the app (default 1) |

## Deploy on Render
One web service serves both the API and the React app.

- Build command: `npm run build`
- Start command: `npm start`
- Health check path: `/api/health`
- Environment: `NODE_ENV=production`, `MONGODB_URI`, `GEMINI_API_KEY`, `JWT_SECRET`
- In Atlas Network Access, allow the service's outbound IP ranges

## Design decisions
- **Chunks never cross pages**, so every chunk has exactly one page to cite.
- **1000-character chunks with 200 overlap**, so text at a boundary is not lost.
- **Separate `chunks` collection**, filtered by document inside the vector search.
- **Embeddings are created before saving**, so a failed API call leaves no half document.
- **Login token in an `httpOnly`, `SameSite=Strict` cookie**, out of reach of page scripts.

## Evaluation
`npm run eval` (in `server/`) runs the questions in `server/eval/questions.json`.
Measured on one 11-page textbook chapter:

| Metric | Result |
|---|---|
| Hit@1 (20 answerable questions) | 20/20 |
| Hit@5 | 20/20 |
| MRR | 1.000 |
| Refused 5 questions the PDF does not answer | 5/5 |

This is a small and easy test: one short document, with questions written after
reading it. It measures retrieval, not whether every answer and citation is correct.

## Limitations
- Scanned PDFs are not supported (no OCR)
- Some PDFs that draw bold text several times give repeated words
- Chat history is not saved, and follow-up questions have no memory
- Page numbers are positions in the PDF, not the numbers printed on the page
- Rate limits are kept in memory and reset on restart
- Do not upload confidential files: text is sent to the Gemini API
