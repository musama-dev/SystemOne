import mongoose from 'mongoose';

export async function connectDB(mongoUri) {
  if (!mongoUri) {
    throw new Error('MONGO_URI is not set in environment variables');
  }
  await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 20000 });
  return mongoose.connection;
}
