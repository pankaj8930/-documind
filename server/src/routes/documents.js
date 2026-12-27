import { Router } from 'express';
import uploadPdf from '../middleware/upload.js';
import { extractPages } from '../services/pdf.js';
import httpError from '../utils/httpError.js';

const router = Router();

// Express 5 sends errors from async handlers to the error handler by itself,
// so no try/catch is needed here.
router.post('/', uploadPdf, async (req, res) => {
  if (!req.file) {
    throw httpError(400, 'Send exactly one PDF in the "file" field');
  }

  const pages = await extractPages(req.file.buffer);

  res.json({ fileName: req.file.originalname, pageCount: pages.length, pages });
});

export default router;
