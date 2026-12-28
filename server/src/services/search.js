import mongoose from 'mongoose';
import Chunk from '../models/Chunk.js';
import { embedQuestion } from './embedding.js';

export const INDEX_NAME = 'chunk_vector_index';
const TOP_K = 5; // chunks returned
// Atlas looks at this many near candidates and keeps the best TOP_K.
// More is more accurate but slower. Phase 8 can tune it.
const NUM_CANDIDATES = 100;

export async function searchChunks(documentId, question) {
  const queryVector = await embedQuestion(question);

  return Chunk.aggregate([
    {
      $vectorSearch: {
        index: INDEX_NAME,
        path: 'embedding',
        queryVector,
        numCandidates: NUM_CANDIDATES,
        limit: TOP_K,
        // Search only inside this PDF. aggregate() does not convert types,
        // so this must be a real ObjectId and not a string.
        filter: { documentId: new mongoose.Types.ObjectId(documentId) },
      },
    },
    // Leave out the embedding: 768 numbers are of no use to the caller.
    { $project: { _id: 0, pageNumber: 1, text: 1, score: { $meta: 'vectorSearchScore' } } },
  ]);
}
