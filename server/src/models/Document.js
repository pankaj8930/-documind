import mongoose from 'mongoose';

// One entry per uploaded PDF.
const documentSchema = new mongoose.Schema(
  {
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    fileName: { type: String, required: true },
    pageCount: { type: Number, required: true },
  },
  { timestamps: true }
);

export default mongoose.model('Document', documentSchema);
