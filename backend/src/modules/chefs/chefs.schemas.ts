import { z } from "zod";

export const listChefsQuerySchema = z.object({
  q: z.string().optional(),
  location: z.string().optional(),
  cuisine: z.string().optional(),
  eventType: z.string().optional(),
  minRating: z.coerce.number().optional(),
  minExperience: z.coerce.number().optional(),
  priceMin: z.coerce.number().optional(),
  priceMax: z.coerce.number().optional(),
  availableOnly: z.coerce.boolean().optional(),
  featured: z.coerce.boolean().optional(),
  sort: z.enum(["rating", "price-asc", "price-desc", "popularity"]).optional().default("popularity"),
  page: z.coerce.number().optional().default(1),
  limit: z.coerce.number().optional().default(12),
});
