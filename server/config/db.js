import mongoose from 'mongoose';

let mongoConnected = false;

export function isMongoConnected() {
  return mongoConnected;
}

/**
 * Connects to MongoDB via MONGODB_URI. If local/Atlas MongoDB is unavailable
 * and USE_IN_MEMORY_FALLBACK is not 'false', activates the instant local store
 * fallback so the server boots immediately without waiting on large binary downloads.
 */
export async function connectDB() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/freshzo';
  const allowFallback = process.env.USE_IN_MEMORY_FALLBACK !== 'false';

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 2000 });
    mongoConnected = true;
    console.log(`MongoDB connected: ${uri}`);
    return { mode: 'mongodb' };
  } catch (err) {
    if (!allowFallback) {
      throw err;
    }
    mongoConnected = false;
    console.warn(
      `MongoDB unreachable (${err.message}). Running with instant local JSON store fallback.`
    );
    return { mode: 'local-fallback' };
  }
}

export async function disconnectDB() {
  if (mongoConnected) {
    await mongoose.disconnect();
    mongoConnected = false;
  }
}
