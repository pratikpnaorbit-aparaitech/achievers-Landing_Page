import dotenv from "dotenv";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const backendDirectory = path.resolve(currentDirectory, "../..");
const localEnvironmentPath = path.join(backendDirectory, ".env");

dotenv.config({ path: localEnvironmentPath, override: false });

const defaultSharedEnvironmentPath = path.resolve(
  backendDirectory,
  "../../All_In_One_Services/backend/.env",
);
const sharedEnvironmentPath =
  process.env.SHARED_ENV_PATH || defaultSharedEnvironmentPath;

if (fs.existsSync(sharedEnvironmentPath)) {
  dotenv.config({ path: sharedEnvironmentPath, override: false });
}

dotenv.config({ path: localEnvironmentPath, override: true });

export const environment = {
  backendDirectory,
  port: Number(process.env.PORT || 5001),
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
  mongoUri:
    process.env.ACADEMY_MONGO_URI ||
    process.env.MONGO_URI ||
    "mongodb://127.0.0.1:27017",
  mongoDbName: process.env.MONGO_DB_NAME || "achievers_academy",
  jwtSecret:
    process.env.JWT_SECRET || "dev_achievers_academy_secret_change_me",
  appName: process.env.APP_NAME || "Achievers Academy",
  isProduction: process.env.NODE_ENV === "production",
};

if (environment.isProduction && environment.jwtSecret.length < 32) {
  throw new Error("JWT_SECRET must contain at least 32 characters in production.");
}
