import mongoose from 'mongoose';
import { env } from './env.js';

const connectDatabase = async () => {
  try {
    const connection = await mongoose.connect(env.mongodbUri);

    console.log(`MongoDB connected: ${connection.connection.host}`);
    console.log(`Database: ${connection.connection.name}`);

    return connection;
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
    throw error;
  }
};

export default connectDatabase;
