"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, Plane, Plus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const SLOTS = ["11:00 AM", "12:30 PM", "2:00 PM", "5:00 PM", "6:30 PM", "7:00 PM", "8:00 PM"];

export default function AvailabilityPage() {
  const now = new Date();
  const [month, setMonth] = React.useState(now.getMonth());
  const [year, setYear] = React.useState(now.getFullYear());
  const [blocked, setBlocked] = React.useState<number[]>([5, 12, 18]);
  const [vacation, setVacation] = React.useState(false);
  const [activeSlots, setActiveSlots] = React.useState<string[]>(["5:00 PM", "6:30 PM", "7:00 PM"]);

  const first = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthName = new Date(year, month).toLocaleString("en-US", { month: "long", year: "numeric" });

  const nav = (dir: number) => {
    let m = month + dir;
    let y = year;
    if (m < 0) { m = 11; y--; } else if (m > 11) { m = 0; y++; }
    setMonth(m); setYear(y);
  };

  const toggleBlock = (day: number) =>
    setBlocked((prev) => (prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]));

  const toggleSlot = (s: string) =>
    setActiveSlots((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Availability</h2>
          <p className="text-[var(--muted-foreground)]">Manage your calendar, slots, and vacation mode.</p>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-2">
          <Plane className="h-4 w-4 text-[var(--primary)]" />
          <span className="text-sm font-medium">Vacation mode</span>
          <Switch checked={vacation} onCheckedChange={setVacation} />
        </div>
      </div>

      {vacation && (
        <div className="rounded-xl bg-[color-mix(in_srgb,var(--accent)_18%,transparent)] p-4 text-sm text-[#92400e] dark:text-[var(--accent)]">
          Vacation mode is on. New bookings are paused until you turn it off.
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>{monthName}</CardTitle>
            <div className="flex gap-1">
              <Button variant="outline" size="icon" onClick={() => nav(-1)}><ChevronLeft className="h-4 w-4" /></Button>
              <Button variant="outline" size="icon" onClick={() => nav(1)}><ChevronRight className="h-4 w-4" /></Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-semibold text-[var(--muted-foreground)]">
              {DAYS.map((d) => <div key={d} className="py-2">{d}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {Array.from({ length: first }).map((_, i) => <div key={`e${i}`} />)}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const isBlocked = blocked.includes(day);
                return (
                  <button
                    key={day}
                    onClick={() => toggleBlock(day)}
                    className={cn(
                      "aspect-square rounded-lg border text-sm transition-colors",
                      isBlocked
                        ? "border-[color-mix(in_srgb,var(--error)_40%,transparent)] bg-[color-mix(in_srgb,var(--error)_12%,transparent)] text-[var(--error)] line-through"
                        : "border-[var(--border)] hover:border-[var(--primary)] hover:bg-[color-mix(in_srgb,var(--primary)_8%,transparent)]"
                    )}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
            <div className="mt-4 flex flex-wrap gap-4 text-xs text-[var(--muted-foreground)]">
              <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded border border-[var(--border)]" /> Available</span>
              <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-[color-mix(in_srgb,var(--error)_20%,transparent)]" /> Blocked</span>
              <span>Tap a date to block/unblock</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Daily time slots</CardTitle>
            <Button variant="ghost" size="sm"><Plus className="h-4 w-4" /> Add</Button>
          </CardHeader>
          <CardContent className="space-y-2">
            {SLOTS.map((s) => {
              const on = activeSlots.includes(s);
              return (
                <button
                  key={s}
                  onClick={() => toggleSlot(s)}
                  className={cn(
                    "flex w-full items-center justify-between rounded-xl border p-3 text-sm transition-colors",
                    on ? "border-[var(--primary)] bg-[color-mix(in_srgb,var(--primary)_8%,transparent)]" : "border-[var(--border)]"
                  )}
                >
                  {s}
                  {on ? <Badge variant="success">Open</Badge> : <Badge variant="secondary">Closed</Badge>}
                </button>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
