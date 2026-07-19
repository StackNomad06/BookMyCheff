"use client";

import { Users, ChefHat, DollarSign, Activity } from "lucide-react";
import { StatCard } from "@/components/dashboard/stat-card";
import { RevenueChart, BookingsBarChart, CategoryPie } from "@/components/dashboard/charts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PLATFORM_GROWTH, WEEKLY_BOOKINGS, EVENT_BREAKDOWN } from "@/lib/analytics-data";
import { formatCurrency } from "@/lib/utils";

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Platform Analytics</h2>
        <p className="text-[var(--muted-foreground)]">Deep insights into revenue, growth, and engagement.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Users} label="Monthly active users" value="18,430" trend={{ value: "11%", up: true }} index={0} />
        <StatCard icon={ChefHat} label="Chef utilization" value="72%" accent="accent" trend={{ value: "5%", up: true }} index={1} />
        <StatCard icon={DollarSign} label="GMV (30d)" value={formatCurrency(892000)} accent="success" trend={{ value: "19%", up: true }} index={2} />
        <StatCard icon={Activity} label="Conversion rate" value="6.8%" trend={{ value: "1%", up: false }} index={3} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Revenue trend</CardTitle></CardHeader>
          <CardContent><RevenueChart data={PLATFORM_GROWTH} /></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Weekly bookings</CardTitle></CardHeader>
          <CardContent><BookingsBarChart data={WEEKLY_BOOKINGS} /></CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Event category distribution</CardTitle></CardHeader>
        <CardContent className="grid items-center gap-6 md:grid-cols-2">
          <CategoryPie data={EVENT_BREAKDOWN} />
          <div className="space-y-3">
            {EVENT_BREAKDOWN.map((e, i) => {
              const colors = ["#D97706", "#FBBF24", "#10B981", "#3b82f6", "#a78bfa"];
              const total = EVENT_BREAKDOWN.reduce((a, x) => a + x.value, 0);
              return (
                <div key={e.name} className="flex items-center gap-3">
                  <span className="h-3 w-3 rounded-full" style={{ background: colors[i] }} />
                  <span className="flex-1 text-sm">{e.name}</span>
                  <span className="text-sm font-semibold">{Math.round((e.value / total) * 100)}%</span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
