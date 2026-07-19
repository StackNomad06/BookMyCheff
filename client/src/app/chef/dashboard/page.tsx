"use client";

import * as React from "react";
import { CalendarDays, DollarSign, Clock, Hourglass } from "lucide-react";
import { StatCard } from "@/components/dashboard/stat-card";
import { RevenueChart, BookingsBarChart } from "@/components/dashboard/charts";
import { BookingCard } from "@/components/dashboard/booking-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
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
  const monthly = bookings.filter((b) => b.status === "paid").reduce((s, b) => s + b.total, 0);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={CalendarDays} label="Total bookings" value={bookings.length} index={0} />
        <StatCard icon={Clock} label="Upcoming events" value={upcoming.length} accent="accent" index={1} />
        <StatCard icon={DollarSign} label="Total earnings" value={formatCurrency(monthly)} accent="success" index={2} />
        <StatCard icon={Hourglass} label="Pending requests" value={pending.length} accent="error" index={3} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Revenue overview</CardTitle></CardHeader>
          <CardContent><RevenueChart data={[]} /></CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>This week&apos;s bookings</CardTitle></CardHeader>
          <CardContent><BookingsBarChart data={[]} /></CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Recent requests</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {upcoming.slice(0, 5).map((b) => <BookingCard key={b.id} booking={b} perspective="chef" />)}
            {upcoming.length === 0 && <p className="text-sm text-[var(--muted-foreground)]">No upcoming bookings yet.</p>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
