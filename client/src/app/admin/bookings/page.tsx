"use client";

import * as React from "react";
import { CalendarDays } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/dashboard/stat-card";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { formatCurrency, formatDate } from "@/lib/utils";
import { BookingStatus, Booking } from "@/types";
import { getBookings } from "@/services/bookings.service";

const variant: Record<BookingStatus, "success" | "warning" | "secondary" | "error"> = {
  confirmed: "success", completed: "secondary", pending: "warning", cancelled: "error", rejected: "error",
};

export default function AdminBookingsPage() {
  const [ALL, setALL] = React.useState<Booking[]>([]);
  const [filter, setFilter] = React.useState<string>("all");

  React.useEffect(() => {
    getBookings().then((res) => setALL(res.data)).catch(() => {});
  }, []);

  const list = filter === "all" ? ALL : ALL.filter((b) => b.status === filter);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Booking Monitoring</h2>
        <p className="text-[var(--muted-foreground)]">Oversee all bookings and status reports across the platform.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard icon={CalendarDays} label="Total" value={ALL.length} index={0} />
        <StatCard icon={CalendarDays} label="Confirmed" value={ALL.filter((b) => b.status === "confirmed").length} accent="success" index={1} />
        <StatCard icon={CalendarDays} label="Pending" value={ALL.filter((b) => b.status === "pending").length} accent="accent" index={2} />
        <StatCard icon={CalendarDays} label="Cancelled" value={ALL.filter((b) => ["cancelled", "rejected"].includes(b.status)).length} accent="error" index={3} />
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>All bookings</CardTitle>
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="confirmed">Confirmed</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] text-left text-[var(--muted-foreground)]">
                  <th className="px-6 py-3 font-medium">Booking</th>
                  <th className="px-6 py-3 font-medium">Chef</th>
                  <th className="px-6 py-3 font-medium">Customer</th>
                  <th className="px-6 py-3 font-medium">Date</th>
                  <th className="px-6 py-3 font-medium">Total</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {list.map((b) => (
                  <tr key={b.id} className="hover:bg-[var(--secondary)]">
                    <td className="px-6 py-4 font-medium">{b.eventType}</td>
                    <td className="px-6 py-4 text-[var(--muted-foreground)]">{b.chefName}</td>
                    <td className="px-6 py-4 text-[var(--muted-foreground)]">{b.customerName}</td>
                    <td className="px-6 py-4 text-[var(--muted-foreground)]">{formatDate(b.date)}</td>
                    <td className="px-6 py-4 font-semibold">{formatCurrency(b.total)}</td>
                    <td className="px-6 py-4"><Badge variant={variant[b.status]} className="capitalize">{b.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
