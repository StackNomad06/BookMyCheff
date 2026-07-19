import { z } from "zod";

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(255).optional(),
  phone: z.string().max(50).optional(),
  location: z.string().max(255).optional(),
  bio: z.string().max(2000).optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(6).max(128),
  newPasswordConfirmation: z.string(),
}).refine((d) => d.newPassword === d.newPasswordConfirmation, {
  message: "Passwords must match",
  path: ["newPasswordConfirmation"],
});
