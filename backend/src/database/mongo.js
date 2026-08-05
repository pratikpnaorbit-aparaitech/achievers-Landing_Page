import mongoose from "mongoose";

import { environment } from "../config/env.js";

let connectionPromise;

export const getDatabaseStatus = () => ({
  databaseName: environment.mongoDbName,
  readyState: mongoose.connection.readyState,
  connected: mongoose.connection.readyState === 1,
});

export const connectToDatabase = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(environment.mongoUri, {
        dbName: environment.mongoDbName,
        maxPoolSize: Number(process.env.MONGO_MAX_POOL_SIZE || 12),
        minPoolSize: Number(process.env.MONGO_MIN_POOL_SIZE || 1),
        serverSelectionTimeoutMS: Number(
          process.env.MONGO_SERVER_SELECTION_TIMEOUT_MS || 8000,
        ),
        socketTimeoutMS: Number(process.env.MONGO_SOCKET_TIMEOUT_MS || 45000),
        retryWrites: true,
        autoIndex: !environment.isProduction,
      })
      .catch((error) => {
        connectionPromise = null;
        throw error;
      });
  }

  await connectionPromise;
  return mongoose.connection;
};
