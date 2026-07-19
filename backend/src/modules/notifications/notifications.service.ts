import { db, schema } from "../../db/index.js";
import { eq, desc, and, sql } from "drizzle-orm";
import { AppError } from "../../lib/AppError.js";

export class NotificationsService {
  async list(userId: string, page = 1, limit = 20) {
    const [countRow] = await db.select({ count: sql<number>`count(*)` })
      .from(schema.notifications)
      .where(eq(schema.notifications.userId, userId));
    const total = Number(countRow?.count ?? 0);

    const rows = await db.select()
      .from(schema.notifications)
      .where(eq(schema.notifications.userId, userId))
      .orderBy(desc(schema.notifications.createdAt))
      .limit(limit)
      .offset((page - 1) * limit);

    const data = rows.map(n => ({
      id: n.id,
      title: n.title,
      message: n.message,
      type: n.type,
      read: n.read,
      createdAt: n.createdAt,
    }));

    const [unread] = await db.select({ count: sql<number>`count(*)` })
      .from(schema.notifications)
      .where(and(eq(schema.notifications.userId, userId), eq(schema.notifications.read, false)));

    return {
      data,
      unreadCount: unread?.count || 0,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async unreadCount(userId: string) {
    const [result] = await db.select({ count: sql<number>`count(*)` })
      .from(schema.notifications)
      .where(and(eq(schema.notifications.userId, userId), eq(schema.notifications.read, false)));

    return { count: result?.count || 0 };
  }

  async markRead(userId: string, notificationId: string) {
    const [notif] = await db.select().from(schema.notifications)
      .where(and(eq(schema.notifications.id, notificationId), eq(schema.notifications.userId, userId)))
      .limit(1);

    if (!notif) {
      throw new AppError({ statusCode: 404, code: "NOT_FOUND", message: "Notification not found" });
    }

    await db.update(schema.notifications).set({ read: true })
      .where(eq(schema.notifications.id, notificationId));

    return { message: "Notification marked as read" };
  }

  async markAllRead(userId: string) {
    await db.update(schema.notifications).set({ read: true })
      .where(eq(schema.notifications.userId, userId));

    return { message: "All notifications marked as read" };
  }
}

export const notificationsService = new NotificationsService();
