import { Router } from "express";
import { asyncHandler } from "../../lib/async-handler.js";
import { authenticate, requireRole } from "../../middleware/auth.js";
import { favoritesService } from "./favorites.service.js";

export const favoritesRouter = Router();

favoritesRouter.get("/",
  authenticate,
  requireRole("customer"),
  asyncHandler(async (req, res) => {
    const result = await favoritesService.list(req.user!.userId);
    res.json({ success: true, ...result });
  }),
);

favoritesRouter.post("/:chefId",
  authenticate,
  requireRole("customer"),
  asyncHandler(async (req, res) => {
    const result = await favoritesService.add(req.user!.userId, String(req.params.chefId));
    res.status(201).json({ success: true, ...result });
  }),
);

favoritesRouter.delete("/:chefId",
  authenticate,
  requireRole("customer"),
  asyncHandler(async (req, res) => {
    const result = await favoritesService.remove(req.user!.userId, String(req.params.chefId));
    res.json({ success: true, ...result });
  }),
);
