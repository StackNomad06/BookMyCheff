"use client";

import * as React from "react";
import { CalendarX } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookingCard } from "@/components/dashboard/booking-card";
import { EmptyState } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { getBookings } from "@/services/bookings.service";
import type { Booking } from "@/types";

export default function BookingsPage() {
  const [bookings, setBookings] = React.useState<Booking[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    getBookings()
      .then((res) => { setBookings(res.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const upcoming = bookings.filter((b) => ["confirmed", "pending"].includes(b.status));
  const past = bookings.filter((b) => b.status === "completed");
  const cancelled = bookings.filter((b) => ["cancelled", "rejected"].includes(b.status));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">My Bookings</h2>
        <p className="text-[var(--muted-foreground)]">Track and manage all your chef bookings.</p>
      </div>

      <Tabs defaultValue="upcoming">
        <TabsList>
          <TabsTrigger value="upcoming">Upcoming ({upcoming.length})</TabsTrigger>
          <TabsTrigger value="past">Completed ({past.length})</TabsTrigger>
          <TabsTrigger value="cancelled">Cancelled ({cancelled.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="upcoming" className="space-y-4">
          {upcoming.length ? upcoming.map((b) => <BookingCard key={b.id} booking={b} />) : (
            <EmptyState icon={CalendarX} title="No upcoming bookings" description="Discover a chef and plan your next event." action={{ label: "Find chefs", onClick: () => {} }} />
          )}
        </TabsContent>
        <TabsContent value="past" className="space-y-4">
          {past.map((b) => (
            <BookingCard key={b.id} booking={b} actions={
              <>
                <Button variant="outline" size="sm" asChild><Link href="/dashboard/reviews">Leave review</Link></Button>
                <Button variant="ghost" size="sm" asChild><Link href={`/chefs/${b.chefId}`}>Book again</Link></Button>
              </>
            } />
          ))}
        </TabsContent>
        <TabsContent value="cancelled" className="space-y-4">
          {cancelled.map((b) => <BookingCard key={b.id} booking={b} />)}
        </TabsContent>
      </Tabs>
    </div>
  );
}
