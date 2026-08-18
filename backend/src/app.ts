import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import cookieParser from "cookie-parser";
import morgan from "morgan";

import { env } from "./config/env";
import { generalLimiter } from "./middleware/rateLimit";
import { notFoundHandler, errorHandler } from "./middleware/errorHandler";
import publicRoutes from "./routes/public.routes";
import adminRoutes from "./routes/admin.routes";

export function createApp() {
  const app = express();

  // Trust the first proxy hop (Render/Railway/Azure/behind Nginx) so
  // rate limiting and secure cookies see the real client IP/protocol.
  app.set("trust proxy", 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "same-site" },
    })
  );

  app.use(
    cors({
      origin: env.FRONTEND_URL,
      credentials: true,
      methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    })
  );

  app.use(compression());
  app.use(cookieParser());
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true, limit: "1mb" }));

  app.use(morgan(env.isProduction ? "combined" : "dev"));

  app.use(generalLimiter);

  app.get("/health", (_req, res) => {
    res.json({ status: "ok", service: "nivzora-backend", timestamp: new Date().toISOString() });
  });

  app.use("/api", publicRoutes);
  app.use("/api/admin", adminRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
