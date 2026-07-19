"use client";

import * as React from "react";
import { Bell, CalendarCheck, CreditCard, MessageSquare, Info, Check } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatRelativeTime, cn } from "@/lib/utils";
import { Notification } from "@/types";
import { getNotifications, markAllNotificationsRead } from "@/services/notifications.service";

const iconMap: Record<string, React.ElementType> = {
  booking: CalendarCheck,
  payment: CreditCard,
  message: MessageSquare,
  system: Info,
};

export default function NotificationsPage() {
  const [items, setItems] = React.useState<Notification[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    getNotifications()
      .then((res) => { setItems(res.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const markAll = async () => {
    try {
      await markAllNotificationsRead();
      setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch { /* ignore */ }
  };
  const unread = items.filter((n) => !n.read).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            Notifications {unread > 0 && <Badge>{unread} new</Badge>}
          </h2>
          <p className="text-[var(--muted-foreground)]">Stay up to date with your bookings and messages.</p>
        </div>
        <Button variant="outline" size="sm" onClick={markAll}><Check className="h-4 w-4" /> Mark all read</Button>
      </div>

      <Card>
        <CardContent className="divide-y divide-[var(--border)] p-0">
          {items.map((n) => {
            const Icon = iconMap[n.type] ?? Bell;
            return (
              <div key={n.id} className={cn("flex items-start gap-4 p-4 transition-colors hover:bg-[var(--secondary)]", !n.read && "bg-[color-mix(in_srgb,var(--primary)_5%,transparent)]")}>
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-[var(--primary)]">
                  <Icon className="h-5 w-5" />
                </div>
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
