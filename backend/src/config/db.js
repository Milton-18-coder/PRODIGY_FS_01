import mongoose from 'mongoose';
import { env } from './env.js';

/**
 * Establishes a MongoDB connection using Mongoose.
 */
export const connectDB = async (uri = env.mongoUri) => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const conn = await mongoose.connect(uri);
  return conn.connection;
};

/**
 * Gracefully closes the active MongoDB connection.
 */
export const disconnectDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
};
