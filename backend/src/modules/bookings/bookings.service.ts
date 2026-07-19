import { v4 as uuid } from "uuid";
import { db, schema } from "../../db/index.js";
import { eq, and, desc, sql } from "drizzle-orm";
import { AppError } from "../../lib/AppError.js";
import type { CreateBookingInput } from "./bookings.schemas.js";

export class BookingsService {
  async create(customerId: string, input: CreateBookingInput) {
    const [chef] = await db.select().from(schema.chefs).where(eq(schema.chefs.id, input.chefId)).limit(1);
    if (!chef) {
      throw new AppError({ statusCode: 400, code: "NOT_FOUND", message: "Chef not found" });
    }

    const [pkg] = await db.select().from(schema.pricingPackages)
      .where(and(eq(schema.pricingPackages.id, input.packageId), eq(schema.pricingPackages.chefId, input.chefId)))
      .limit(1);
    if (!pkg) {
      throw new AppError({ statusCode: 400, code: "NOT_FOUND", message: "Package not found for this chef" });
    }
    if (input.guests < pkg.minGuests) {
      throw new AppError({ statusCode: 400, code: "VALIDATION_ERROR", message: `Minimum ${pkg.minGuests} guests required` });
    }

    const subtotal = pkg.pricePerPerson * input.guests;
    const serviceFee = Math.round(subtotal * 0.1 * 100) / 100;
    const tax = Math.round(subtotal * 0.08 * 100) / 100;
    const total = subtotal + serviceFee + tax;

    const now = new Date().toISOString();
    const bookingId = uuid();

    await db.insert(schema.bookings).values({
      id: bookingId,
      chefId: input.chefId,
      customerId,
      packageId: input.packageId,
      eventType: input.eventType,
      date: input.date,
      time: input.time,
      guests: input.guests,
      address: JSON.stringify(input.address),
      specialRequirements: input.specialRequirements,
      packageName: pkg.name,
      subtotal,
      serviceFee,
      tax,
      total,
      status: "pending",
      createdAt: now,
      updatedAt: now,
    });

    await db.insert(schema.payments).values({
      id: uuid(),
      bookingId,
      customerId,
      chefId: input.chefId,
      amount: total,
      platformFee: serviceFee,
      chefPayout: total - serviceFee - tax,
      status: "pending",
      method: "Card",
      createdAt: now,
    });

    await db.insert(schema.notifications).values({
      id: uuid(),
      userId: input.chefId,
      title: "New Booking Request",
      message: `You have a new booking request for ${input.eventType} on ${input.date}`,
      type: "booking",
      link: `/chef/bookings/${bookingId}`,
      createdAt: now,
    });

    return { id: bookingId, status: "pending", total, message: "Booking created. Complete payment to confirm." };
  }

  async listByUser(userId: string, status?: string, role?: string) {
    const condition = role === "chef"
      ? eq(schema.bookings.chefId, userId)
      : eq(schema.bookings.customerId, userId);

    let rows;
    const baseSelect = db.select().from(schema.bookings)
      .leftJoin(schema.chefs, eq(schema.bookings.chefId, schema.chefs.id))
      .leftJoin(schema.users as any, eq(schema.bookings.customerId, schema.users.id));

    if (status === "upcoming") {
      rows = await baseSelect.where(and(condition, eq(schema.bookings.status, "confirmed"))).orderBy(desc(schema.bookings.createdAt));
    } else if (status === "past") {
      rows = await baseSelect.where(and(condition, eq(schema.bookings.status, "completed"))).orderBy(desc(schema.bookings.createdAt));
    } else if (status === "cancelled") {
      rows = await baseSelect.where(and(condition, eq(schema.bookings.status, "cancelled"))).orderBy(desc(schema.bookings.createdAt));
    } else if (status) {
      rows = await baseSelect.where(and(condition, eq(schema.bookings.status, status as any))).orderBy(desc(schema.bookings.createdAt));
    } else {
      rows = await baseSelect.where(condition).orderBy(desc(schema.bookings.createdAt));
    }

    const data = await Promise.all(rows.map(async (row: any) => {
      const b = row.bookings;
      const [chefUser] = await db.select({ name: schema.users.name, avatar: schema.users.avatar })
        .from(schema.users).where(eq(schema.users.id, b.chefId)).limit(1);
      const [custUser] = await db.select({ name: schema.users.name, avatar: schema.users.avatar })
        .from(schema.users).where(eq(schema.users.id, b.customerId)).limit(1);
      const addr = b.address ? JSON.parse(b.address) : {};

      return {
        id: b.id,
        chefId: b.chefId,
        chefName: chefUser?.name || "",
        chefAvatar: chefUser?.avatar || null,
        customerName: custUser?.name || "",
        customerAvatar: custUser?.avatar || null,
        eventType: b.eventType,
        date: b.date,
        time: b.time,
        guests: b.guests,
        address: `${addr.street || ""}, ${addr.city || ""}`,
        packageName: b.packageName,
        total: b.total,
        status: b.status,
        createdAt: b.createdAt,
      };
    }));

    const counts = await db.select({
      status: schema.bookings.status,
      count: sql<number>`count(*)`,
    })
      .from(schema.bookings)
      .where(eq(schema.bookings.customerId, userId))
      .groupBy(schema.bookings.status);

    const meta = { total: data.length, upcoming: 0, completed: 0, cancelled: 0 };
    counts.forEach((c: any) => {
      if (c.status === "confirmed") meta.upcoming = Number(c.count);
      else if (c.status === "completed") meta.completed = Number(c.count);
      else if (c.status === "cancelled") meta.cancelled = Number(c.count);
    });

    return { data, meta };
  }

  async getById(bookingId: string, userId: string) {
    const [booking] = await db.select().from(schema.bookings).where(eq(schema.bookings.id, bookingId)).limit(1);
    if (!booking) {
      throw new AppError({ statusCode: 404, code: "NOT_FOUND", message: "Booking not found" });
    }
    if (booking.customerId !== userId && booking.chefId !== userId) {
      throw new AppError({ statusCode: 403, code: "FORBIDDEN", message: "Not your booking" });
    }
    return { data: booking };
  }

  async cancel(bookingId: string, userId: string, reason?: string) {
    const [booking] = await db.select().from(schema.bookings).where(eq(schema.bookings.id, bookingId)).limit(1);
    if (!booking) {
      throw new AppError({ statusCode: 404, code: "NOT_FOUND", message: "Booking not found" });
    }
    if (booking.customerId !== userId && booking.chefId !== userId) {
      throw new AppError({ statusCode: 403, code: "FORBIDDEN", message: "Not your booking" });
    }
    if (booking.status === "cancelled") {
      throw new AppError({ statusCode: 400, code: "ALREADY_CANCELLED", message: "Booking already cancelled" });
    }
    if (booking.status === "completed") {
      throw new AppError({ statusCode: 400, code: "CANNOT_CANCEL", message: "Cannot cancel completed booking" });
    }

    const now = new Date().toISOString();
    await db.update(schema.bookings).set({
      status: "cancelled", cancelledAt: now, cancelReason: reason || null, updatedAt: now,
    }).where(eq(schema.bookings.id, bookingId));

    await db.update(schema.payments).set({ status: "refunded", refundedAt: now })
      .where(eq(schema.payments.bookingId, bookingId));

    return {
      id: bookingId,
      status: "cancelled",
      refundAmount: booking.total,
      message: "Booking cancelled. Refund will be processed within 5-7 business days.",
    };
  }
}

export const bookingsService = new BookingsService();
