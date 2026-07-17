"use client";

import { BookingCard } from "@/components/dashboard/booking-card";
import { BOOKINGS } from "@/lib/mock-data";

export default function HistoryPage() {
  const history = [...BOOKINGS].sort((a, b) => +new Date(b.date) - +new Date(a.date));
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Booking History</h2>
        <p className="text-[var(--muted-foreground)]">A complete record of all your past and present bookings.</p>
      </div>
      <div className="space-y-4">
        {history.map((b) => <BookingCard key={b.id} booking={b} />)}
      </div>
    </div>
  );
}
