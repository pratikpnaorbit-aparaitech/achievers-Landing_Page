import "./src/config/env.js";

import compression from "compression";
import cors from "cors";
import express from "express";
import rateLimit from "express-rate-limit";

import { environment } from "./src/config/env.js";
import bootstrapAdmin from "./src/database/bootstrap.js";
import {
  connectToDatabase,
  getDatabaseStatus,
} from "./src/database/mongo.js";
import { startFinanceReminderService } from "./src/services/financeReminderService.js";
import adminRoutes from "./src/routes/adminRoutes.js";
import authRoutes from "./src/routes/authRoutes.js";
import publicRoutes from "./src/routes/publicRoutes.js";
import studentRoutes from "./src/routes/studentRoutes.js";
import teacherRoutes from "./src/routes/teacherRoutes.js";

const app = express();
app.disable("x-powered-by");

const configuredOrigins = String(
  process.env.CLIENT_URLS || environment.clientUrl,
)
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);
const allowedOrigins = new Set([
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  ...configuredOrigins,
]);

app.set("trust proxy", 1);
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  next();
});
app.use(
  cors({
    credentials: true,
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin)) return callback(null, true);
      if (!environment.isProduction) {
        try {
          const { hostname } = new URL(origin);
          if (["localhost", "127.0.0.1", "::1"].includes(hostname)) {
            return callback(null, true);
          }
        } catch {
          return callback(new Error("Invalid request origin."));
        }
      }
      return callback(new Error("Request origin is not allowed."));
    },
  }),
);
app.use(compression());
app.use(express.json({ limit: "5mb" }));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many login attempts. Please try again shortly." },
});

app.get("/api/health", (_req, res) => {
  const database = getDatabaseStatus();
  res.status(database.connected ? 200 : 503).json({
    status: database.connected ? "ok" : "unavailable",
    database,
    app: environment.appName,
  });
});

app.use("/api/public", publicRoutes);
app.use("/api/auth/login", authLimiter);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/student", studentRoutes);
app.use("/api/teacher", teacherRoutes);

app.use("/api", (_req, res) => {
  res.status(404).json({ message: "API route was not found." });
});

app.use((error, req, res, _next) => {
  if (error?.code === 11000) {
    const field = Object.keys(error.keyPattern || {})[0] || "value";
    return res.status(409).json({ message: `This ${field} is already in use.` });
  }
  if (error?.name === "ValidationError" || error?.name === "CastError") {
    return res.status(400).json({ message: error.message });
  }
  if (error?.message?.includes("origin")) {
    return res.status(403).json({ message: "Request origin is not allowed." });
  }

  console.error(`Unhandled ${req.method} ${req.originalUrl}: ${error?.message || error}`);
  return res.status(500).json({ message: "Unexpected server error." });
});

const startServer = async () => {
  try {
    await connectToDatabase();
    await bootstrapAdmin();
    startFinanceReminderService();

    app.listen(environment.port, () => {
      console.log(
        `${environment.appName} API running on http://localhost:${environment.port} with database "${environment.mongoDbName}"`,
      );
    });
  } catch (error) {
    console.error(`Backend startup failed: ${error.message}`);
    process.exitCode = 1;
  }
};

startServer();
