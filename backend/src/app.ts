import express from "express";
import cors from "cors";
import { authRouter } from "./modules/auth/auth.routes.js";
import { chefsRouter } from "./modules/chefs/chefs.routes.js";
import { bookingsRouter } from "./modules/bookings/bookings.routes.js";
import { reviewsRouter } from "./modules/reviews/reviews.routes.js";
import { favoritesRouter } from "./modules/favorites/favorites.routes.js";
import { profileRouter } from "./modules/profile/profile.routes.js";
import { notificationsRouter } from "./modules/notifications/notifications.routes.js";
import { publicRouter } from "./modules/public/public.routes.js";
import { uploadRouter } from "./modules/upload/upload.routes.js";

export function createApp() {
  const app = express();

  app.use(cors({ origin: true, credentials: true }));
  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ extended: true }));

  app.get("/health", (_req, res) => {
    res.json({ success: true, message: "OK", timestamp: new Date().toISOString() });
  });

  app.use("/uploads", express.static("uploads"));

  app.use("/api/auth", authRouter);
  app.use("/api/chefs", chefsRouter);
  app.use("/api/bookings", bookingsRouter);
  app.use("/api/reviews", reviewsRouter);
  app.use("/api/favorites", favoritesRouter);
  app.use("/api/profile", profileRouter);
  app.use("/api/notifications", notificationsRouter);
  app.use("/api/upload", uploadRouter);
  app.use("/api", publicRouter);

  app.use((_req, res) => {
    res.status(404).json({ success: false, code: "ROUTE_NOT_FOUND", message: "Route not found" });
  });

  app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    const statusCode = err.statusCode || 500;
    const code = err.code || "INTERNAL_SERVER_ERROR";
    const message = err.isOperational ? err.message : "Internal server error";
    console.error(`[ERROR] ${code}: ${err.message}`, err.isOperational ? "" : err.stack);
    res.status(statusCode).json({ success: false, code, message, ...(err.details ? { details: err.details } : {}) });
  });

  return app;
}
