import { Router } from "express";
import { asyncHandler } from "../../lib/async-handler.js";
import { validate } from "../../middleware/validate.js";
import { authenticate, requireRole } from "../../middleware/auth.js";
import { bookingsService } from "./bookings.service.js";
import { createBookingSchema } from "./bookings.schemas.js";

export const bookingsRouter = Router();

bookingsRouter.get("/",
  authenticate,
  asyncHandler(async (req, res) => {
    const status = req.query.status as string | undefined;
    const result = await bookingsService.listByUser(req.user!.userId, status, req.user!.role);
    res.json({ success: true, ...result });
  }),
);

bookingsRouter.get("/:id",
  authenticate,
  asyncHandler(async (req, res) => {
    const result = await bookingsService.getById(String(req.params.id), req.user!.userId);
    res.json({ success: true, ...result });
  }),
);

bookingsRouter.post("/",
  authenticate,
  requireRole("customer"),
  validate({ body: createBookingSchema }),
  asyncHandler(async (req, res) => {
    const result = await bookingsService.create(req.user!.userId, req.body);
    res.status(201).json({ success: true, ...result });
  }),
);

bookingsRouter.patch("/:id/cancel",
  authenticate,
  asyncHandler(async (req, res) => {
    const result = await bookingsService.cancel(String(req.params.id), req.user!.userId, req.body.reason);
    res.json({ success: true, ...result });
  }),
);
