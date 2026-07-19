"use client";

import * as React from "react";
import { CalendarDays, DollarSign, Clock, Hourglass, TrendingUp } from "lucide-react";
import { StatCard } from "@/components/dashboard/stat-card";
import { RevenueChart, BookingsBarChart } from "@/components/dashboard/charts";
import { BookingCard } from "@/components/dashboard/booking-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { REVENUE_DATA, WEEKLY_BOOKINGS, ACTIVITY } from "@/lib/analytics-data";
import { formatCurrency, formatRelativeTime } from "@/lib/utils";
import { getBookings } from "@/services/bookings.service";
import type { Booking } from "@/types";

export default function ChefDashboard() {
  const [bookings, setBookings] = React.useState<Booking[]>([]);

  React.useEffect(() => {
    getBookings()
      .then((res) => setBookings(res.data))
      .catch(() => {});
  }, []);

  const upcoming = bookings.filter((b) => ["confirmed", "pending"].includes(b.status));
  const pending = bookings.filter((b) => b.status === "pending");
  const monthly = REVENUE_DATA[REVENUE_DATA.length - 1].revenue;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={CalendarDays} label="Total bookings" value={bookings.length} trend={{ value: "18%", up: true }} index={0} />
        <StatCard icon={Clock} label="Upcoming events" value={upcoming.length} accent="accent" index={1} />
        <StatCard icon={DollarSign} label="Monthly earnings" value={formatCurrency(monthly)} accent="success" trend={{ value: "10%", up: true }} index={2} />
        <StatCard icon={Hourglass} label="Pending requests" value={pending.length} accent="error" index={3} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Revenue overview</CardTitle>
            <span className="inline-flex items-center gap-1 text-sm text-[var(--success)]"><TrendingUp className="h-4 w-4" /> +24% YoY</span>
          </CardHeader>
          <CardContent><RevenueChart data={REVENUE_DATA} /></CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>This week&apos;s bookings</CardTitle></CardHeader>
          <CardContent><BookingsBarChart data={WEEKLY_BOOKINGS} /></CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Recent requests</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {upcoming.slice(0, 2).map((b) => <BookingCard key={b.id} booking={b} perspective="chef" />)}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Activity timeline</CardTitle></CardHeader>
          <CardContent>
            <div className="relative space-y-5 border-l-2 border-[var(--border)] pl-5">
              {ACTIVITY.map((a) => (
                <div key={a.id} className="relative">
                  <span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full bg-[var(--primary)]" />
                  <p className="text-sm">{a.text}</p>
                  <p className="text-xs text-[var(--muted-foreground)]">{formatRelativeTime(a.time)}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
