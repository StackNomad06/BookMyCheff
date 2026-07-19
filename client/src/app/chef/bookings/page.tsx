"use client";

import * as React from "react";
import { Check, X, CalendarClock } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookingCard } from "@/components/dashboard/booking-card";
import { Button } from "@/components/ui/button";
import { Booking, BookingStatus } from "@/types";
import { getBookings } from "@/services/bookings.service";

export default function ChefBookingsPage() {
  const [bookings, setBookings] = React.useState<Booking[]>([]);

  React.useEffect(() => {
    getBookings().then((res) => setBookings(res.data)).catch(() => {});
  }, []);

  const setStatus = (id: string, status: BookingStatus) =>
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));

  const pending = bookings.filter((b) => b.status === "pending");
  const confirmed = bookings.filter((b) => b.status === "confirmed");
  const completed = bookings.filter((b) => b.status === "completed");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Booking Management</h2>
        <p className="text-[var(--muted-foreground)]">Accept, reject, or reschedule incoming requests.</p>
      </div>

      <Tabs defaultValue="pending">
        <TabsList>
          <TabsTrigger value="pending">Requests ({pending.length})</TabsTrigger>
          <TabsTrigger value="confirmed">Confirmed ({confirmed.length})</TabsTrigger>
          <TabsTrigger value="completed">Completed ({completed.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4">
          {pending.map((b) => (
            <BookingCard key={b.id} booking={b} perspective="chef" actions={
              <>
                <Button variant="success" size="sm" onClick={() => setStatus(b.id, "confirmed")}><Check className="h-4 w-4" /> Accept</Button>
                <Button variant="destructive" size="sm" onClick={() => setStatus(b.id, "rejected")}><X className="h-4 w-4" /> Reject</Button>
                <Button variant="outline" size="sm"><CalendarClock className="h-4 w-4" /> Reschedule</Button>
              </>
            } />
          ))}
        </TabsContent>
        <TabsContent value="confirmed" className="space-y-4">
          {confirmed.map((b) => (
            <BookingCard key={b.id} booking={b} perspective="chef" actions={
              <>
                <Button variant="outline" size="sm" onClick={() => setStatus(b.id, "completed")}>Mark completed</Button>
                <Button variant="ghost" size="sm">Message customer</Button>
              </>
            } />
          ))}
        </TabsContent>
        <TabsContent value="completed" className="space-y-4">
          {completed.map((b) => <BookingCard key={b.id} booking={b} perspective="chef" actions={<span className="text-sm text-[var(--success)]">Payment received</span>} />)}
        </TabsContent>
      </Tabs>
    </div>
  );
}
