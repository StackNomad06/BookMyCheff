"use client";

import Image from "next/image";
import Link from "next/link";
import { CalendarDays, Clock, Users, MapPin } from "lucide-react";
import { Booking, BookingStatus } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency, formatDate } from "@/lib/utils";

const statusVariant: Record<BookingStatus, "success" | "warning" | "secondary" | "error"> = {
  confirmed: "success",
  completed: "secondary",
  pending: "warning",
  cancelled: "error",
  rejected: "error",
};

export function BookingCard({
  booking,
  perspective = "customer",
  actions,
}: {
  booking: Booking;
  perspective?: "customer" | "chef";
  actions?: React.ReactNode;
}) {
  const name = perspective === "customer" ? booking.chefName : booking.customerName;
  const avatar = perspective === "customer" ? booking.chefAvatar : booking.customerAvatar;

  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <Image src={avatar} alt={name} width={52} height={52} className="h-13 w-13 rounded-xl object-cover" />
            <div>
              <div className="flex items-center gap-2">
                <p className="font-semibold">{name}</p>
                <Badge variant={statusVariant[booking.status]} className="capitalize">{booking.status}</Badge>
              </div>
              <p className="text-sm text-[var(--muted-foreground)]">{booking.eventType} · {booking.packageName}</p>
            </div>
          </div>
          <p className="text-lg font-bold">{formatCurrency(booking.total)}</p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 text-sm text-[var(--muted-foreground)] sm:grid-cols-4">
          <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-4 w-4" /> {formatDate(booking.date)}</span>
          <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4" /> {booking.time}</span>
          <span className="inline-flex items-center gap-1.5"><Users className="h-4 w-4" /> {booking.guests} guests</span>
          <span className="inline-flex items-center gap-1.5 truncate"><MapPin className="h-4 w-4 shrink-0" /> {booking.address.split(",")[1] ?? booking.address}</span>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-4">
          {actions ?? (
            <>
              <Button variant="outline" size="sm" asChild>
                <Link href={`/chefs/${booking.chefId}`}>View chef</Link>
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/dashboard/chat">Message</Link>
              </Button>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
