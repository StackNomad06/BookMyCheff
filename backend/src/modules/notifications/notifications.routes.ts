import { Router } from "express";
import { asyncHandler } from "../../lib/async-handler.js";
import { authenticate } from "../../middleware/auth.js";
import { notificationsService } from "./notifications.service.js";

export const notificationsRouter = Router();

notificationsRouter.get("/",
  authenticate,
  asyncHandler(async (req, res) => {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const result = await notificationsService.list(req.user!.userId, page, limit);
    res.json({ success: true, ...result });
  }),
);

notificationsRouter.get("/unread-count",
  authenticate,
  asyncHandler(async (req, res) => {
    const result = await notificationsService.unreadCount(req.user!.userId);
    res.json({ success: true, ...result });
  }),
);

notificationsRouter.patch("/read-all",
  authenticate,
  asyncHandler(async (req, res) => {
    const result = await notificationsService.markAllRead(req.user!.userId);
    res.json({ success: true, ...result });
  }),
);

notificationsRouter.patch("/:id/read",
  authenticate,
  asyncHandler(async (req, res) => {
    const result = await notificationsService.markRead(req.user!.userId, String(req.params.id));
    res.json({ success: true, ...result });
  }),
);
