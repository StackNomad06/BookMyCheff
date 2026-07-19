import { api } from "@/lib/api";
import type { Notification } from "@/types";

interface NotificationListResponse {
  data: Notification[];
  unreadCount: number;
  pagination: { page: number; limit: number; total: number };
}

export async function getNotifications(page = 1, limit = 20): Promise<NotificationListResponse> {
  const { data } = await api.get("/notifications", { params: { page, limit } });
  return data;
}

export async function getUnreadCount(): Promise<{ count: number }> {
  const { data } = await api.get("/notifications/unread-count");
  return data;
}

export async function markNotificationRead(id: string): Promise<{ message: string }> {
  const { data } = await api.patch(`/notifications/${id}/read`);
  return data;
}

export async function markAllNotificationsRead(): Promise<{ message: string }> {
  const { data } = await api.patch("/notifications/read-all");
  return data;
}
