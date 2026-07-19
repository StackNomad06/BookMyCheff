import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(255),
  email: z.string().trim().email(),
  password: z.string().min(6).max(128),
  passwordConfirmation: z.string(),
  role: z.enum(["customer", "chef"]),
  acceptTerms: z.literal(true),
}).refine((d) => d.password === d.passwordConfirmation, {
  message: "Passwords must match",
  path: ["passwordConfirmation"],
});

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
  role: z.enum(["customer", "chef", "admin"]),
});

export const verifyOtpSchema = z.object({
  email: z.string().trim().email(),
  code: z.string().length(6),
});

export const resendOtpSchema = z.object({
  email: z.string().trim().email(),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(6).max(128),
  passwordConfirmation: z.string(),
}).refine((d) => d.password === d.passwordConfirmation, {
  message: "Passwords must match",
  path: ["passwordConfirmation"],
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;
