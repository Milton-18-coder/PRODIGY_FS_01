import mongoose from 'mongoose';
import { env } from './env.js';

export const connectDB = async (uri = env.mongoUri) => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const conn = await mongoose.connect(uri);
  return conn.connection;
};

export const disconnectDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
};
