import mongoose from 'mongoose';
import Document from '../models/Document.js';
import httpError from '../utils/httpError.js';

// A very long "question" would waste AI quota.
const MAX_QUESTION_LENGTH = 500;

export default async function validateQuestion(req, res, next) {
  // req.body is undefined when the request is not JSON.
  const { documentId, question } = req.body ?? {};

  if (!mongoose.isObjectIdOrHexString(documentId)) {
    throw httpError(400, 'Send a valid "documentId"');
  }
  if (typeof question !== 'string' || !question.trim()) {
    throw httpError(400, 'Send a "question"');
  }
  if (question.length > MAX_QUESTION_LENGTH) {
    throw httpError(400, `Question is longer than ${MAX_QUESTION_LENGTH} characters`);
  }
  // Checked before embedding, so a wrong id costs no AI call. Someone else's
  // document also gives 404, which does not reveal that it exists.
  if (!(await Document.exists({ _id: documentId, ownerId: req.userId }))) {
    throw httpError(404, 'Document not found');
  }

  req.body.question = question.trim();
  next();
}
