import { Router } from 'express';
import uploadPdf from '../middleware/upload.js';
import { extractPages } from '../services/pdf.js';
import { ingestDocument } from '../services/ingest.js';
import Document from '../models/Document.js';
import httpError from '../utils/httpError.js';

const router = Router();

// Express 5 sends errors from async handlers to the error handler by itself,
// so no try/catch is needed here.
router.post('/', uploadPdf, async (req, res) => {
  if (!req.file) {
    throw httpError(400, 'Send exactly one PDF in the "file" field');
  }

  const pages = await extractPages(req.file.buffer);

  const result = await ingestDocument(req.file.originalname, pages);
  res.status(201).json(result);
});

// The list for the UI, newest first. Until login is added (Phase 7),
// everyone sees every document.
router.get('/', async (req, res) => {
  const docs = await Document.find().sort({ createdAt: -1 });
  res.json({
    documents: docs.map(({ _id, fileName, pageCount }) => ({ documentId: _id, fileName, pageCount })),
  });
});

export default router;
