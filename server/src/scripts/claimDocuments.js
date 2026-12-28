// Gives documents uploaded before login existed to one account.
// Run: npm run claim-documents -- you@example.com
import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDb } from '../config/db.js';
import Document from '../models/Document.js';
import User from '../models/User.js';

await connectDb();

const email = process.argv[2]?.trim().toLowerCase();
const user = email && (await User.findOne({ email }));

if (!user) {
  console.log('No account with that email. Register in the app first.');
  process.exitCode = 1;
} else {
  const { modifiedCount } = await Document.updateMany(
    { ownerId: { $exists: false } },
    { ownerId: user._id }
  );
  console.log(`${modifiedCount} document(s) now belong to ${email}`);
}

await mongoose.disconnect();
