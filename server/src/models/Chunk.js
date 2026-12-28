import mongoose from 'mongoose';

// Chunks live in their own collection, not inside the document, because
// vector search returns individual chunks and a MongoDB document is capped at 16 MB.
const chunkSchema = new mongoose.Schema({
  documentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Document', required: true, index: true },
  pageNumber: { type: Number, required: true },
  text: { type: String, required: true },
  embedding: { type: [Number], required: true },
});

export default mongoose.model('Chunk', chunkSchema);
