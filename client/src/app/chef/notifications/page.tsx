"use client";

import * as React from "react";
import { Bell, CalendarCheck, CreditCard, MessageSquare, Info, Check, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatRelativeTime, cn } from "@/lib/utils";
import { getNotifications, markAllNotificationsRead } from "@/services/notifications.service";
import type { Notification } from "@/types";

const iconMap: Record<string, React.ElementType> = { booking: CalendarCheck, payment: CreditCard, message: MessageSquare, system: Info };

export default function ChefNotificationsPage() {
  const [items, setItems] = React.useState<Notification[]>([]);
  const [unread, setUnread] = React.useState(0);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    getNotifications()
      .then((res) => { setItems(res.data); setUnread(res.unreadCount); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleMarkAll = async () => {
    await markAllNotificationsRead();
    setItems((p) => p.map((n) => ({ ...n, read: true })));
    setUnread(0);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">Notifications {unread > 0 && <Badge>{unread} new</Badge>}</h2>
          <p className="text-[var(--muted-foreground)]">Booking alerts, payments, and system updates.</p>
        </div>
        {unread > 0 && (
          <Button variant="outline" size="sm" onClick={handleMarkAll}>
            <Check className="h-4 w-4" /> Mark all read
          </Button>
        )}
      </div>

      <Card>
        <CardContent className="divide-y divide-[var(--border)] p-0">
          {loading ? (
            <div className="flex items-center justify-center py-12"><Loader2 className="h-5 w-5 animate-spin text-[var(--muted-foreground)]" /></div>
          ) : items.length === 0 ? (
            <p className="px-6 py-12 text-center text-sm text-[var(--muted-foreground)]">No notifications yet.</p>
          ) : items.map((n) => {
            const Icon = iconMap[n.type] ?? Bell;
            return (
              <div key={n.id} className={cn("flex items-start gap-4 p-4 hover:bg-[var(--secondary)]", !n.read && "bg-[color-mix(in_srgb,var(--primary)_5%,transparent)]")}>
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-[var(--primary)]"><Icon className="h-5 w-5" /></div>
                <div className="flex-1">
                  <p className="text-sm font-semibold">{n.title}</p>
                  <p className="text-sm text-[var(--muted-foreground)]">{n.message}</p>
                  <p className="mt-1 text-xs text-[var(--muted-foreground)]">{formatRelativeTime(n.createdAt)}</p>
                </div>
                {!n.read && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[var(--primary)]" />}
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
