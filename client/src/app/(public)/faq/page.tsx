"use client";

import * as React from "react";
import { ChevronDown, HelpCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

const FAQS = [
  { q: "How do I book a private chef?", a: "Simply search for chefs by location, cuisine, or event type, browse their profiles and packages, then follow our 7-step booking flow to confirm your date, guests, and payment." },
  { q: "What is included in the price?", a: "Most packages include menu consultation, grocery shopping, cooking, serving, and full kitchen cleanup. Premium packages may add wine pairing, waitstaff, and table styling." },
  { q: "Can I customize the menu?", a: "Absolutely. You can add special requirements during booking and message your chef directly to tailor the menu to dietary needs, allergies, and preferences." },
  { q: "What is your cancellation policy?", a: "You get free cancellation up to 48 hours before your event. Cancellations within 48 hours may incur a partial fee depending on the chef's policy." },
  { q: "Are the chefs verified?", a: "Yes. Every chef undergoes identity verification, document checks, and food safety certification review before being listed on ChefConnect." },
  { q: "How are payments handled?", a: "Payments are processed securely with 256-bit encryption. You're only charged once your booking is confirmed, and chefs are paid after the event is completed." },
  { q: "Can I become a chef on ChefConnect?", a: "Yes! Sign up as a chef, complete your profile, upload your certifications, and submit for verification. Once approved, you can start receiving bookings." },
];

export default function FaqPage() {
  const [open, setOpen] = React.useState<number | null>(0);

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <div className="text-center">
        <HelpCircle className="mx-auto mb-4 h-10 w-10 text-[var(--primary)]" />
        <h1 className="text-4xl font-bold tracking-tight">Frequently asked questions</h1>
        <p className="mt-3 text-[var(--muted-foreground)]">Everything you need to know about booking with ChefConnect.</p>
      </div>

      <div className="mt-10 space-y-3">
        {FAQS.map((f, i) => (
          <div key={i} className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)]">
            <button
              onClick={() => setOpen(open === i ? null : i)}
              className="flex w-full items-center justify-between gap-4 p-5 text-left"
            >
              <span className="font-semibold">{f.q}</span>
              <ChevronDown className={cn("h-5 w-5 shrink-0 text-[var(--muted-foreground)] transition-transform", open === i && "rotate-180")} />
            </button>
            <AnimatePresence initial={false}>
              {open === i && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <p className="px-5 pb-5 text-sm text-[var(--muted-foreground)]">{f.a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  );
}
