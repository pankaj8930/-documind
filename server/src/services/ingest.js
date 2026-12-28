import Document from '../models/Document.js';
import Chunk from '../models/Chunk.js';
import { chunkPages } from './chunk.js';
import { embedDocuments } from './embedding.js';

export async function ingestDocument(ownerId, fileName, pages) {
  const chunks = chunkPages(pages);

  // Embed everything BEFORE saving, so a failed API call leaves nothing behind.
  const vectors = await embedDocuments(fileName, chunks.map((c) => c.text));

  const doc = await Document.create({ ownerId, fileName, pageCount: pages.length });
  try {
    await Chunk.insertMany(
      chunks.map((chunk, i) => ({ ...chunk, documentId: doc._id, embedding: vectors[i] }))
    );
  } catch (err) {
    // Do not leave a half-saved document.
    await Chunk.deleteMany({ documentId: doc._id });
    await doc.deleteOne();
    throw err;
  }

  return { documentId: doc._id, fileName, pageCount: pages.length, chunkCount: chunks.length };
}
