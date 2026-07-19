"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check, ChevronLeft, ChevronRight, CalendarDays, Users, MapPin,
  MessageSquare, CreditCard, PartyPopper, Minus, Plus, ShieldCheck, Loader2,
} from "lucide-react";
import { Chef, EventType } from "@/types";
import { useBookingStore } from "@/store/booking-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate, cn } from "@/lib/utils";
import { getEventTypes } from "@/services/chefs.service";
import { createBooking } from "@/services/bookings.service";

const STEPS = ["Event", "Date & Time", "Guests", "Address", "Details", "Summary", "Payment"];
const TIMES = ["11:00 AM", "12:30 PM", "2:00 PM", "5:00 PM", "6:30 PM", "7:00 PM", "8:00 PM"];

export function BookingWizard({ chef }: { chef: Chef }) {
  const params = useSearchParams();
  const { step, draft, next, prev, update, updateAddress, setStep, reset } = useBookingStore();
  const [confirmed, setConfirmed] = React.useState(false);
  const [processing, setProcessing] = React.useState(false);
  const [eventTypes, setEventTypes] = React.useState<{ name: string; description: string }[]>([]);

  const pkgId = params.get("package") || chef.packages[0].id;
  const pkg = chef.packages.find((p) => p.id === pkgId) ?? chef.packages[0];

  React.useEffect(() => {
    getEventTypes()
      .then((res) => setEventTypes(res.data))
      .catch(() => {});
  }, []);

  React.useEffect(() => {
    reset();
    update({ chefId: chef.id, packageId: pkg.id, guests: pkg.minGuests });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const subtotal = pkg.pricePerPerson * draft.guests;
  const serviceFee = Math.round(subtotal * 0.1);
  const tax = Math.round(subtotal * 0.08);
  const total = subtotal + serviceFee + tax;

  const canProceed = () => {
    switch (step) {
      case 1: return !!draft.eventType;
      case 2: return !!draft.date && !!draft.time;
      case 3: return draft.guests >= pkg.minGuests;
      case 4: return draft.address.street && draft.address.city && draft.address.zip;
      default: return true;
    }
  };

  const submit = async () => {
    setProcessing(true);
    await new Promise((r) => setTimeout(r, 2000));
    try {
      await createBooking({
        chefId: chef.id,
        packageId: pkgId,
        eventType: draft.eventType ?? "",
        date: draft.date ?? "",
        time: draft.time ?? "",
        guests: draft.guests,
        address: draft.address,
        specialRequirements: draft.specialRequirements,
      });
      setConfirmed(true);
    } catch {
      // error handling
    } finally {
      setProcessing(false);
    }
  };

  if (confirmed) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-4 text-center">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring" }}>
          <div className="grid h-20 w-20 place-items-center rounded-full bg-[color-mix(in_srgb,var(--success)_18%,transparent)]">
            <PartyPopper className="h-9 w-9 text-[var(--success)]" />
          </div>
        </motion.div>
        <h1 className="mt-6 text-2xl font-bold">Booking confirmed!</h1>
        <p className="mt-2 text-[var(--muted-foreground)]">
          Your {draft.eventType} with {chef.name} on {draft.date && formatDate(draft.date)} at {draft.time} is confirmed. A receipt has been sent to your email.
        </p>
        <div className="mt-8 flex gap-3">
          <Button asChild><Link href="/dashboard/bookings">View my bookings</Link></Button>
          <Button variant="outline" asChild><Link href="/chefs">Book another</Link></Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Stepper */}
      <div className="mb-8">
        <div className="flex items-center">
          {STEPS.map((label, i) => {
            const n = i + 1;
            const done = n < step;
            const active = n === step;
            return (
              <React.Fragment key={label}>
                <button
                  onClick={() => n < step && setStep(n)}
                  className="flex flex-col items-center gap-1.5"
                  disabled={n > step}
                >
                  <span className={cn(
                    "grid h-9 w-9 place-items-center rounded-full text-sm font-semibold transition-colors",
                    done && "bg-[var(--success)] text-white",
                    active && "bg-[var(--primary)] text-[var(--primary-foreground)]",
                    !done && !active && "bg-[var(--secondary)] text-[var(--muted-foreground)]"
                  )}>
                    {done ? <Check className="h-4 w-4" /> : n}
                  </span>
                  <span className={cn("hidden text-[11px] sm:block", active ? "font-semibold" : "text-[var(--muted-foreground)]")}>
                    {label}
                  </span>
                </button>
                {i < STEPS.length - 1 && (
                  <div className={cn("mx-1 h-0.5 flex-1 rounded", n < step ? "bg-[var(--success)]" : "bg-[var(--border)]")} />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <div>
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
            >
              {step === 1 && (
                <StepShell icon={PartyPopper} title="What's the occasion?" subtitle="Select the type of event you're planning.">
                  <div className="grid gap-3 sm:grid-cols-2">
                    {(eventTypes.length ? eventTypes : [{ name: "Dinner Party", description: "Intimate dining" }, { name: "Birthday", description: "Celebration" }, { name: "Wedding", description: "Special day" }, { name: "Corporate", description: "Business event" }]).map((e) => (
                      <button
                        key={e.name}
                        onClick={() => update({ eventType: e.name as EventType })}
                        className={cn(
                          "flex items-center gap-3 rounded-xl border p-4 text-left transition-all",
                          draft.eventType === e.name
                            ? "border-[var(--primary)] bg-[color-mix(in_srgb,var(--primary)_8%,transparent)]"
                            : "border-[var(--border)] hover:border-[var(--muted-foreground)]"
                        )}
                      >
                        
                        <div>
                          <p className="font-semibold">{e.name}</p>
                          <p className="text-xs text-[var(--muted-foreground)]">{e.description}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </StepShell>
              )}

              {step === 2 && (
                <StepShell icon={CalendarDays} title="Choose date & time" subtitle="When would you like the chef to arrive?">
                  <div className="space-y-5">
                    <div className="space-y-1.5">
                      <Label htmlFor="date">Event date</Label>
                      <Input id="date" type="date" value={draft.date ?? ""} onChange={(e) => update({ date: e.target.value })} />
                    </div>
                    <div>
                      <Label>Time slot</Label>
                      <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
                        {TIMES.map((t) => (
                          <button
                            key={t}
                            onClick={() => update({ time: t })}
                            className={cn(
                              "rounded-lg border py-2 text-sm transition-colors",
                              draft.time === t
                                ? "border-[var(--primary)] bg-[color-mix(in_srgb,var(--primary)_10%,transparent)] text-[var(--primary)]"
                                : "border-[var(--border)]"
                            )}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </StepShell>
              )}

              {step === 3 && (
                <StepShell icon={Users} title="How many guests?" subtitle={`This package requires a minimum of ${pkg.minGuests} guests.`}>
                  <div className="flex items-center justify-center gap-6 py-8">
                    <Button variant="outline" size="icon" className="h-12 w-12" onClick={() => update({ guests: Math.max(pkg.minGuests, draft.guests - 1) })}>
                      <Minus className="h-5 w-5" />
                    </Button>
                    <div className="text-center">
                      <p className="text-5xl font-bold">{draft.guests}</p>
                      <p className="text-sm text-[var(--muted-foreground)]">guests</p>
                    </div>
                    <Button variant="outline" size="icon" className="h-12 w-12" onClick={() => update({ guests: draft.guests + 1 })}>
                      <Plus className="h-5 w-5" />
                    </Button>
                  </div>
                </StepShell>
              )}

              {step === 4 && (
                <StepShell icon={MapPin} title="Where's the event?" subtitle="Provide the address where the chef will cook.">
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="street">Street address</Label>
                      <Input id="street" placeholder="221B Baker Street" value={draft.address.street} onChange={(e) => updateAddress({ street: e.target.value })} />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-3">
                      <div className="space-y-1.5 sm:col-span-1">
                        <Label htmlFor="city">City</Label>
                        <Input id="city" placeholder="New York" value={draft.address.city} onChange={(e) => updateAddress({ city: e.target.value })} />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="state">State</Label>
                        <Input id="state" placeholder="NY" value={draft.address.state} onChange={(e) => updateAddress({ state: e.target.value })} />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="zip">ZIP</Label>
                        <Input id="zip" placeholder="10001" value={draft.address.zip} onChange={(e) => updateAddress({ zip: e.target.value })} />
                      </div>
                    </div>
                  </div>
                </StepShell>
              )}

              {step === 5 && (
                <StepShell icon={MessageSquare} title="Special requirements" subtitle="Any dietary needs, allergies, or requests? (optional)">
                  <Textarea
                    rows={6}
                    placeholder="e.g. One guest is vegetarian, another is gluten-free. We'd love a seafood-focused menu."
                    value={draft.specialRequirements}
                    onChange={(e) => update({ specialRequirements: e.target.value })}
                  />
                </StepShell>
              )}

              {step === 6 && (
                <StepShell icon={Check} title="Review your booking" subtitle="Please confirm the details below.">
                  <div className="space-y-3">
                    <SummaryRow label="Chef" value={chef.name} />
                    <SummaryRow label="Package" value={`${pkg.name} · ${pkg.courses} courses`} />
                    <SummaryRow label="Event type" value={draft.eventType ?? "—"} />
                    <SummaryRow label="Date & time" value={`${draft.date ? formatDate(draft.date) : "—"} · ${draft.time ?? "—"}`} />
                    <SummaryRow label="Guests" value={`${draft.guests}`} />
                    <SummaryRow label="Address" value={`${draft.address.street}, ${draft.address.city} ${draft.address.zip}`} />
                    {draft.specialRequirements && <SummaryRow label="Notes" value={draft.specialRequirements} />}
                  </div>
                </StepShell>
              )}

              {step === 7 && (
                <StepShell icon={CreditCard} title="Mock Payment" subtitle="This is a simulated payment — no real charges will be made.">
                  <div className="space-y-4">
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
                      <div className="flex items-center gap-3">
                        <div className="grid h-10 w-14 place-items-center rounded-lg bg-gradient-to-br from-yellow-400 to-yellow-600 text-xs font-bold text-white">
                          MOCK
                        </div>
                        <div className="flex-1">
                          <p className="font-mono text-sm tracking-widest">•••• •••• •••• 4242</p>
                          <p className="text-xs text-[var(--muted-foreground)]">12/28 · Alex Johnson</p>
                        </div>
                        <ShieldCheck className="h-5 w-5 text-[var(--success)]" />
                      </div>
                    </div>
                    <div className="flex items-center gap-2 rounded-xl bg-[color-mix(in_srgb,var(--muted)_15%,transparent)] p-3 text-sm text-[var(--muted-foreground)]">
                      <CreditCard className="h-4 w-4 shrink-0" /> No real payment will be processed. This is a demo.
                    </div>
                  </div>
                </StepShell>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="mt-8 flex items-center justify-between">
            <Button variant="outline" onClick={prev} disabled={step === 1}>
              <ChevronLeft className="h-4 w-4" /> Back
            </Button>
            {step < 7 ? (
              <Button onClick={next} disabled={!canProceed()}>
                Continue <ChevronRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button onClick={submit} disabled={processing} className="min-w-40">
                  {processing ? <><Loader2 className="h-4 w-4 animate-spin" /> Processing payment…</> : `Pay ${formatCurrency(total)}`}
              </Button>
            )}
          </div>
        </div>

        {/* Summary sidebar */}
        <aside>
          <Card className="sticky top-20">
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <Image
                  src={chef.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(chef.name)}&size=128&background=random&color=fff&rounded=true`}
                  alt={chef.name}
                  width={48}
                  height={48}
                  className="h-12 w-12 rounded-xl object-cover"
                />
                <div>
                  <p className="font-semibold">{chef.name}</p>
                  <p className="text-xs text-[var(--muted-foreground)]">{chef.specialization}</p>
                </div>
              </div>
              <Badge variant="accent" className="mt-3">{pkg.name} Package</Badge>

              <div className="mt-4 space-y-2 border-t border-[var(--border)] pt-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-[var(--muted-foreground)]">{formatCurrency(pkg.pricePerPerson)} × {draft.guests} guests</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--muted-foreground)]">Service fee</span>
                  <span>{formatCurrency(serviceFee)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--muted-foreground)]">Tax</span>
                  <span>{formatCurrency(tax)}</span>
                </div>
              </div>
              <div className="mt-3 flex justify-between border-t border-[var(--border)] pt-3 text-lg font-bold">
                <span>Total</span>
                <span>{formatCurrency(total)}</span>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}

function StepShell({ icon: Icon, title, subtitle, children }: { icon: React.ElementType; title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-6 flex items-start gap-3">
        <div className="grid h-11 w-11 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-[var(--primary)]">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-xl font-bold">{title}</h2>
          <p className="text-sm text-[var(--muted-foreground)]">{subtitle}</p>
        </div>
      </div>
      {children}
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-[var(--border)] pb-3 text-sm">
      <span className="text-[var(--muted-foreground)]">{label}</span>
      <span className="text-right font-medium">{value}</span>
    </div>
  );
}
