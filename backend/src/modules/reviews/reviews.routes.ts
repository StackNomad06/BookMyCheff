import { Router } from "express";
import { asyncHandler } from "../../lib/async-handler.js";
import { validate } from "../../middleware/validate.js";
import { authenticate, requireRole } from "../../middleware/auth.js";
import { reviewsService } from "./reviews.service.js";
import { createReviewSchema } from "./reviews.schemas.js";

export const reviewsRouter = Router();

reviewsRouter.get("/",
  authenticate,
  asyncHandler(async (req, res) => {
    const result = await reviewsService.listByUser(req.user!.userId);
    res.json({ success: true, ...result });
  }),
);

reviewsRouter.post("/",
  authenticate,
  requireRole("customer"),
  validate({ body: createReviewSchema }),
  asyncHandler(async (req, res) => {
    const result = await reviewsService.create(req.user!.userId, req.body);
    res.status(201).json({ success: true, ...result });
  }),
);
