import { z } from "zod";

export const createBookingSchema = z.object({
  chefId: z.string().uuid(),
  packageId: z.string().uuid(),
  eventType: z.string().min(1),
  date: z.string().min(1),
  time: z.string().min(1),
  guests: z.number().int().positive(),
  address: z.object({
    street: z.string().min(1),
    city: z.string().min(1),
    state: z.string().optional(),
    zip: z.string().min(1),
  }),
  specialRequirements: z.string().optional(),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
