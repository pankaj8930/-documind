import { Router } from 'express';
import validateQuestion from '../middleware/validateQuestion.js';
import { searchChunks } from '../services/search.js';

const router = Router();

router.post('/', validateQuestion, async (req, res) => {
  const { documentId, question } = req.body;
  res.json({ results: await searchChunks(documentId, question) });
});

export default router;
