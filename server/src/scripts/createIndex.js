// Run once: npm run create-index
import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDb } from '../config/db.js';
import Chunk from '../models/Chunk.js';
import { DIMENSIONS } from '../services/embedding.js';
import { INDEX_NAME } from '../services/search.js';

await connectDb();

const [existing] = await Chunk.collection.listSearchIndexes(INDEX_NAME).toArray();

if (existing) {
  console.log(`Index "${INDEX_NAME}" already exists (status: ${existing.status})`);
} else {
  await Chunk.collection.createSearchIndex({
    name: INDEX_NAME,
    type: 'vectorSearch',
    definition: {
      fields: [
        // Cosine compares the direction of two vectors, the usual choice for text.
        { type: 'vector', path: 'embedding', numDimensions: DIMENSIONS, similarity: 'cosine' },
        // A field must be listed here before $vectorSearch can filter on it.
        { type: 'filter', path: 'documentId' },
      ],
    },
  });
  console.log(`Index "${INDEX_NAME}" requested. Atlas needs a minute or so to build it.`);
}

await mongoose.disconnect();
