import { Router } from "express";
import { asyncHandler } from "../../lib/async-handler.js";
import { validate } from "../../middleware/validate.js";
import { chefsService } from "./chefs.service.js";
import { listChefsQuerySchema } from "./chefs.schemas.js";

export const chefsRouter = Router();

chefsRouter.get("/",
  asyncHandler(async (req, res) => {
    const result = await chefsService.list(req.query as any);
    res.json({ success: true, ...result });
  }),
);

chefsRouter.get("/cuisines",
  asyncHandler(async (_req, res) => {
    const result = await chefsService.getCuisines();
    res.json({ success: true, ...result });
  }),
);

chefsRouter.get("/event-types",
  asyncHandler(async (_req, res) => {
    const result = await chefsService.getEventTypes();
    res.json({ success: true, ...result });
  }),
);

chefsRouter.get("/:id",
  asyncHandler(async (req, res) => {
    const result = await chefsService.getById(String(req.params.id));
    res.json({ success: true, data: result });
  }),
);

chefsRouter.get("/:id/reviews",
  asyncHandler(async (req, res) => {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const result = await chefsService.getReviews(String(req.params.id), page, limit);
    res.json({ success: true, ...result });
  }),
);
