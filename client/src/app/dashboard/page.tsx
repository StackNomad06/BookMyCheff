"use client";

import Link from "next/link";
import * as React from "react";
import { motion } from "framer-motion";
import { CalendarDays, Heart, CreditCard, Star, ArrowRight, Sparkles } from "lucide-react";
import { StatCard } from "@/components/dashboard/stat-card";
import { BookingCard } from "@/components/dashboard/booking-card";
import { CategoryPie } from "@/components/dashboard/charts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EVENT_BREAKDOWN } from "@/lib/analytics-data";
import { useAuthStore } from "@/store/auth-store";
import { formatCurrency } from "@/lib/utils";
import { ChefCard } from "@/components/shared/chef-card";
import { getBookings } from "@/services/bookings.service";
import { getChefs } from "@/services/chefs.service";
import type { Booking, Chef } from "@/types";

export default function DashboardOverview() {
  const user = useAuthStore((s) => s.user);
  const [bookings, setBookings] = React.useState<Booking[]>([]);
  const [chefs, setChefs] = React.useState<Chef[]>([]);

  React.useEffect(() => {
    getBookings().then((res) => setBookings(res.data)).catch(() => {});
    getChefs({ limit: 3 }).then((res) => setChefs(res.data)).catch(() => {});
  }, []);

  const upcoming = bookings.filter((b) => ["confirmed", "pending"].includes(b.status));
  const totalSpent = bookings.filter((b) => b.status !== "cancelled").reduce((a, b) => a + b.total, 0);

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[var(--primary)] to-[var(--primary-hover)] p-6 text-white sm:p-8"
      >
        <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
        <p className="text-sm text-white/80">Welcome back,</p>
        <h2 className="text-2xl font-bold sm:text-3xl">{user?.name ?? "Guest"} 👋</h2>
        <p className="mt-1 max-w-md text-white/90">You have {upcoming.length} upcoming events. Ready to plan your next unforgettable experience?</p>
        <Button variant="accent" className="mt-5" asChild>
          <Link href="/chefs">Book a chef <ArrowRight className="h-4 w-4" /></Link>
        </Button>
      </motion.div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={CalendarDays} label="Total bookings" value={bookings.length} trend={{ value: "12%", up: true }} index={0} />
        <StatCard icon={Sparkles} label="Upcoming events" value={upcoming.length} accent="accent" index={1} />
        <StatCard icon={CreditCard} label="Total spent" value={formatCurrency(totalSpent)} accent="success" trend={{ value: "8%", up: true }} index={2} />
        <StatCard icon={Heart} label="Saved chefs" value={chefs.length} accent="error" index={3} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Upcoming bookings</CardTitle>
            <Button variant="ghost" size="sm" asChild><Link href="/dashboard/bookings">View all</Link></Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {upcoming.slice(0, 2).map((b) => <BookingCard key={b.id} booking={b} />)}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Your event mix</CardTitle></CardHeader>
          <CardContent><CategoryPie data={EVENT_BREAKDOWN} /></CardContent>
        </Card>
      </div>

      <div>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold flex items-center gap-2"><Star className="h-5 w-5 text-[var(--accent)]" /> Recommended for you</h3>
          <Button variant="ghost" size="sm" asChild><Link href="/chefs">Browse all</Link></Button>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {chefs.slice(0, 3).map((c, i) => <ChefCard key={c.id} chef={c} index={i} />)}
        </div>
      </div>
    </div>
  );
}
