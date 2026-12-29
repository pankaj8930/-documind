import { Router } from 'express';
import mongoose from 'mongoose';
import uploadPdf from '../middleware/upload.js';
import { extractPages } from '../services/pdf.js';
import { ingestDocument } from '../services/ingest.js';
import Document from '../models/Document.js';
import Chunk from '../models/Chunk.js';
import { uploadLimit } from '../middleware/aiLimits.js';
import httpError from '../utils/httpError.js';

const router = Router();

// Express 5 sends errors from async handlers to the error handler by itself,
// so no try/catch is needed here.
router.post('/', uploadLimit, uploadPdf, async (req, res) => {
  if (!req.file) {
    throw httpError(400, 'Send exactly one PDF in the "file" field');
  }

  const pages = await extractPages(req.file.buffer);

  const result = await ingestDocument(req.userId, req.file.originalname, pages);
  res.status(201).json(result);
});

// The list for the UI: only this user's documents, newest first.
router.get('/', async (req, res) => {
  const docs = await Document.find({ ownerId: req.userId }).sort({ createdAt: -1 });
  res.json({
    documents: docs.map(({ _id, fileName, pageCount }) => ({ documentId: _id, fileName, pageCount })),
  });
});

router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  // The owner is part of the query, so nobody can delete another user's PDF.
  const doc = mongoose.isObjectIdOrHexString(id) &&
    (await Document.findOne({ _id: id, ownerId: req.userId }));
  if (!doc) throw httpError(404, 'Document not found');

  // Chunks first: if this fails halfway, the document is still listed
  // and the user can press delete again.
  await Chunk.deleteMany({ documentId: doc._id });
  await doc.deleteOne();
  res.json({ ok: true });
});

export default router;
