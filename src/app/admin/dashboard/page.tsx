"use client";

import { Users, ChefHat, DollarSign, CalendarDays, TrendingUp } from "lucide-react";
import { StatCard } from "@/components/dashboard/stat-card";
import { RevenueChart, CategoryPie } from "@/components/dashboard/charts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PLATFORM_GROWTH, EVENT_BREAKDOWN, ACTIVITY } from "@/lib/analytics-data";
import { formatCurrency, formatRelativeTime } from "@/lib/utils";

export default function AdminDashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Platform Overview</h2>
        <p className="text-[var(--muted-foreground)]">Monitor growth, users, and revenue across ChefConnect.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Users} label="Total users" value="24,812" trend={{ value: "14%", up: true }} index={0} />
        <StatCard icon={ChefHat} label="Active chefs" value="1,204" accent="accent" trend={{ value: "9%", up: true }} index={1} />
        <StatCard icon={DollarSign} label="Platform revenue" value={formatCurrency(315000)} accent="success" trend={{ value: "22%", up: true }} index={2} />
        <StatCard icon={CalendarDays} label="Total bookings" value="8,940" trend={{ value: "3%", up: false }} index={3} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Revenue growth</CardTitle>
            <span className="inline-flex items-center gap-1 text-sm text-[var(--success)]"><TrendingUp className="h-4 w-4" /> +162% YTD</span>
          </CardHeader>
          <CardContent><RevenueChart data={PLATFORM_GROWTH} /></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Bookings by event</CardTitle></CardHeader>
          <CardContent><CategoryPie data={EVENT_BREAKDOWN} /></CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Growth metrics</CardTitle></CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-3">
            {[
              { label: "New signups (30d)", value: "3,120", sub: "+18% vs last month" },
              { label: "Chef approval rate", value: "87%", sub: "212 approved" },
              { label: "Avg. booking value", value: formatCurrency(842), sub: "+6% vs last month" },
            ].map((m) => (
              <div key={m.label} className="rounded-xl border border-[var(--border)] p-4">
                <p className="text-2xl font-bold">{m.value}</p>
                <p className="text-sm font-medium">{m.label}</p>
                <p className="text-xs text-[var(--success)]">{m.sub}</p>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Recent activity</CardTitle></CardHeader>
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
