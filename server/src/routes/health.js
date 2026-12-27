import { Router } from 'express';

const router = Router();

// Kept free of database and AI calls, so it answers only one question:
// "is the server process running?"
router.get('/', (req, res) => {
  res.json({ status: 'ok' });
});

export default router;
