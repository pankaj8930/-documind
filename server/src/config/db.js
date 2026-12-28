import mongoose from 'mongoose';

export async function connectDb() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is missing. Add it to server/.env');
  }
  // dbName is set here so it does not depend on what the connection string says.
  await mongoose.connect(process.env.MONGODB_URI, { dbName: 'documind' });
}
