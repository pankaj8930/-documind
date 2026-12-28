import { Router } from 'express';
import validateQuestion from '../middleware/validateQuestion.js';
import { answerQuestion } from '../services/answer.js';

const router = Router();

router.post('/', validateQuestion, async (req, res) => {
  const { documentId, question } = req.body;
  res.json(await answerQuestion(documentId, question));
});

export default router;
