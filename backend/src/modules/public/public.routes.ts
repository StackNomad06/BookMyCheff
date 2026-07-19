import { Router } from "express";
import { asyncHandler } from "../../lib/async-handler.js";
import { db, schema } from "../../db/index.js";
import { eq } from "drizzle-orm";

export const publicRouter = Router();

publicRouter.get("/testimonials",
  asyncHandler(async (_req, res) => {
    const rows = await db.select().from(schema.testimonials)
      .where(eq(schema.testimonials.active, true))
      .orderBy(schema.testimonials.displayOrder);

    const data = rows.map(t => ({
      id: t.id,
      name: t.name,
      role: t.role,
      avatar: t.avatar,
      rating: t.rating,
      quote: t.quote,
    }));
    res.json({ success: true, data });
  }),
);

publicRouter.get("/faqs",
  asyncHandler(async (_req, res) => {
    const rows = await db.select().from(schema.faqs)
      .where(eq(schema.faqs.active, true))
      .orderBy(schema.faqs.displayOrder);

    const data = rows.map(f => ({
      id: f.id,
      question: f.question,
      answer: f.answer,
    }));
    res.json({ success: true, data });
  }),
);

publicRouter.get("/cuisines",
  asyncHandler(async (_req, res) => {
    const rows = await db.select()
      .from(schema.cuisines)
      .orderBy(schema.cuisines.displayOrder);

    const data = rows.map(c => ({ name: c.name }));
    res.json({ success: true, data });
  }),
);

publicRouter.get("/event-types",
  asyncHandler(async (_req, res) => {
    const rows = await db.select()
      .from(schema.eventTypes)
      .orderBy(schema.eventTypes.displayOrder);

    const data = rows.map(et => ({ name: et.name, description: et.description }));
    res.json({ success: true, data });
  }),
);

publicRouter.post("/contact",
  asyncHandler(async (req, res) => {
    const { name, email, subject, message } = req.body;
    console.log(`[CONTACT] ${name} <${email}> - ${subject}: ${message}`);
    res.json({ success: true, message: "Message sent. We'll get back to you within 24 hours." });
  }),
);
