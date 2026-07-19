import { v4 as uuid } from "uuid";
import { db, schema } from "../../db/index.js";
import { eq, desc, sql } from "drizzle-orm";
import { AppError } from "../../lib/AppError.js";
import type { CreateReviewInput } from "./reviews.schemas.js";

export class ReviewsService {
  async create(userId: string, input: CreateReviewInput) {
    const [booking] = await db.select().from(schema.bookings).where(eq(schema.bookings.id, input.bookingId)).limit(1);
    if (!booking) {
      throw new AppError({ statusCode: 400, code: "NOT_FOUND", message: "Booking not found" });
    }
    if (booking.customerId !== userId) {
      throw new AppError({ statusCode: 403, code: "FORBIDDEN", message: "Not your booking" });
    }
    if (booking.status !== "completed") {
      throw new AppError({ statusCode: 400, code: "INVALID_STATUS", message: "Booking not completed" });
    }

    const [existing] = await db.select().from(schema.reviews).where(eq(schema.reviews.bookingId, input.bookingId)).limit(1);
    if (existing) {
      throw new AppError({ statusCode: 409, code: "ALREADY_EXISTS", message: "Already reviewed this booking" });
    }

    const [user] = await db.select().from(schema.users).where(eq(schema.users.id, userId)).limit(1);
    const now = new Date().toISOString();
    const reviewId = uuid();

    await db.insert(schema.reviews).values({
      id: reviewId,
      bookingId: input.bookingId,
      chefId: booking.chefId,
      customerId: userId,
      authorName: user!.name,
      authorAvatar: user!.avatar,
      rating: input.rating,
      eventType: booking.eventType,
      comment: input.comment,
      createdAt: now,
    });

    const [stats] = await db.select({
      avg: sql<number>`round(avg(rating), 1)`,
      count: sql<number>`count(*)`,
    }).from(schema.reviews).where(eq(schema.reviews.chefId, booking.chefId));

    await db.update(schema.chefs).set({
      rating: stats?.avg ?? 0,
      reviewCount: Number(stats?.count ?? 0),
      updatedAt: now,
    }).where(eq(schema.chefs.id, booking.chefId));

    return { id: reviewId, message: "Review submitted successfully" };
  }

  async listByUser(userId: string) {
    const rows = await db.select().from(schema.reviews)
      .where(eq(schema.reviews.customerId, userId))
      .orderBy(desc(schema.reviews.createdAt));

    const data = await Promise.all(rows.map(async (r) => {
      const [chefUser] = await db.select({ name: schema.users.name, avatar: schema.users.avatar })
        .from(schema.users).where(eq(schema.users.id, r.chefId)).limit(1);
      return {
        id: r.id,
        chefId: r.chefId,
        chefName: chefUser?.name || "",
        chefAvatar: chefUser?.avatar || null,
        rating: r.rating,
        eventType: r.eventType,
        comment: r.comment,
        date: r.createdAt,
      };
    }));

    return { data };
  }
}

export const reviewsService = new ReviewsService();
