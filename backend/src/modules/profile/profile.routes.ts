import { Router } from "express";
import { asyncHandler } from "../../lib/async-handler.js";
import { validate } from "../../middleware/validate.js";
import { authenticate } from "../../middleware/auth.js";
import { profileService } from "./profile.service.js";
import { updateProfileSchema, changePasswordSchema } from "./profile.schemas.js";

export const profileRouter = Router();

profileRouter.get("/",
  authenticate,
  asyncHandler(async (req, res) => {
    const result = await profileService.get(req.user!.userId);
    res.json({ success: true, ...result });
  }),
);

profileRouter.patch("/",
  authenticate,
  validate({ body: updateProfileSchema }),
  asyncHandler(async (req, res) => {
    const result = await profileService.update(req.user!.userId, req.body);
    res.json({ success: true, ...result });
  }),
);

profileRouter.post("/change-password",
  authenticate,
  validate({ body: changePasswordSchema }),
  asyncHandler(async (req, res) => {
    const result = await profileService.changePassword(req.user!.userId, req.body.currentPassword, req.body.newPassword);
    res.json({ success: true, ...result });
  }),
);

profileRouter.delete("/",
  authenticate,
  asyncHandler(async (req, res) => {
    const result = await profileService.deleteAccount(req.user!.userId);
    res.json({ success: true, ...result });
  }),
);
