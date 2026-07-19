import { Router } from "express";
import { asyncHandler } from "../../lib/async-handler.js";
import { validate } from "../../middleware/validate.js";
import { authenticate } from "../../middleware/auth.js";
import { authService } from "./auth.service.js";
import { registerSchema, loginSchema, verifyOtpSchema, resendOtpSchema, refreshSchema, forgotPasswordSchema, resetPasswordSchema } from "./auth.schemas.js";

export const authRouter = Router();

authRouter.post("/register",
  validate({ body: registerSchema }),
  asyncHandler(async (req, res) => {
    const result = await authService.register(req.body);
    res.status(201).json({ success: true, ...result });
  }),
);

authRouter.post("/verify-otp",
  validate({ body: verifyOtpSchema }),
  asyncHandler(async (req, res) => {
    const result = await authService.verifyOtp(req.body);
    res.json({ success: true, ...result });
  }),
);

authRouter.post("/resend-otp",
  validate({ body: resendOtpSchema }),
  asyncHandler(async (req, res) => {
    const result = await authService.resendOtp(req.body.email);
    res.json({ success: true, ...result });
  }),
);

authRouter.post("/login",
  validate({ body: loginSchema }),
  asyncHandler(async (req, res) => {
    const result = await authService.login(req.body);
    res.json({ success: true, ...result });
  }),
);

authRouter.post("/refresh",
  validate({ body: refreshSchema }),
  asyncHandler(async (req, res) => {
    const result = await authService.refresh(req.body.refreshToken);
    res.json({ success: true, ...result });
  }),
);

authRouter.post("/logout",
  authenticate,
  asyncHandler(async (_req, res) => {
    res.json({ success: true, message: "Logged out successfully" });
  }),
);

authRouter.post("/forgot-password",
  validate({ body: forgotPasswordSchema }),
  asyncHandler(async (req, res) => {
    const result = await authService.forgotPassword(req.body.email);
    res.json({ success: true, ...result });
  }),
);

authRouter.post("/reset-password",
  validate({ body: resetPasswordSchema }),
  asyncHandler(async (req, res) => {
    const result = await authService.resetPassword(req.body.token, req.body.password);
    res.json({ success: true, ...result });
  }),
);
