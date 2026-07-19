"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { MapPin, UtensilsCrossed, CalendarHeart, Search, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getCuisines, getEventTypes } from "@/services/chefs.service";

export function Hero() {
  const router = useRouter();
  const [location, setLocation] = React.useState("");
  const [cuisine, setCuisine] = React.useState("");
  const [event, setEvent] = React.useState("");
  const [cuisines, setCuisines] = React.useState<{ name: string }[]>([]);
  const [eventTypes, setEventTypes] = React.useState<{ name: string }[]>([]);

  React.useEffect(() => {
    getCuisines().then((res) => setCuisines(res.data)).catch(() => {});
    getEventTypes().then((res) => setEventTypes(res.data)).catch(() => {});
  }, []);

  const search = () => {
    const params = new URLSearchParams();
    if (location) params.set("location", location);
    if (cuisine) params.set("cuisine", cuisine);
    if (event) params.set("event", event);
    router.push(`/chefs?${params.toString()}`);
  };

  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[color-mix(in_srgb,var(--accent)_18%,transparent)] via-[var(--background)] to-[var(--background)]" />
      <div className="absolute -right-24 -top-24 -z-10 h-96 w-96 rounded-full bg-[color-mix(in_srgb,var(--primary)_20%,transparent)] blur-3xl" />
      <div className="absolute -left-24 top-40 -z-10 h-80 w-80 rounded-full bg-[color-mix(in_srgb,var(--accent)_25%,transparent)] blur-3xl" />

      <div className="mx-auto max-w-7xl px-4 pb-16 pt-16 sm:px-6 sm:pt-24 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--card)] px-4 py-1.5 text-sm shadow-premium"
          >
            <span className="flex -space-x-1.5">
              {[0, 1, 2].map((i) => (
                <Star key={i} className="h-3.5 w-3.5 fill-[var(--accent)] text-[var(--accent)]" />
              ))}
            </span>
            <span className="font-medium">Trusted by 25,000+ happy hosts</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.05 }}
            className="text-4xl font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl"
          >
            Book a world-class{" "}
            <span className="bg-gradient-to-r from-[var(--primary)] to-[var(--accent)] bg-clip-text text-transparent">
              private chef
            </span>{" "}
            for any occasion
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.12 }}
            className="mx-auto mt-5 max-w-xl text-lg text-[var(--muted-foreground)]"
          >
            From intimate dinners to grand weddings — discover top-rated chefs, compare menus, and book unforgettable culinary experiences at your table.
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mx-auto mt-10 max-w-4xl rounded-2xl border border-[var(--border)] bg-[var(--card)] p-3 shadow-premium-lg"
        >
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_auto]">
            <div className="flex items-center gap-2.5 rounded-xl bg-[var(--secondary)] px-3.5">
              <MapPin className="h-5 w-5 shrink-0 text-[var(--primary)]" />
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Location (e.g. New York)"
                className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-[var(--muted-foreground)]"
              />
            </div>

            <Select value={cuisine} onValueChange={setCuisine}>
              <SelectTrigger className="h-14 rounded-xl border-0 bg-[var(--secondary)] px-3.5">
                <div className="flex items-center gap-2.5">
                  <UtensilsCrossed className="h-5 w-5 text-[var(--primary)]" />
                  <SelectValue placeholder="Cuisine" />
                </div>
              </SelectTrigger>
              <SelectContent>
                {(cuisines?.length ? cuisines : [{ name: "Italian" }, { name: "Asian" }, { name: "Mexican" }]).map((c) => (
                  <SelectItem key={c.name} value={c.name}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={event} onValueChange={setEvent}>
              <SelectTrigger className="h-14 rounded-xl border-0 bg-[var(--secondary)] px-3.5">
                <div className="flex items-center gap-2.5">
                  <CalendarHeart className="h-5 w-5 text-[var(--primary)]" />
                  <SelectValue placeholder="Event type" />
                </div>
              </SelectTrigger>
              <SelectContent>
                {(eventTypes.length ? eventTypes : [{ name: "Dinner Party" }, { name: "Birthday" }, { name: "Wedding" }]).map((e) => (
                  <SelectItem key={e.name} value={e.name}>
                    {e.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button size="lg" className="h-14 lg:w-14 lg:px-0" onClick={search}>
              <Search className="h-5 w-5" />
              <span className="lg:hidden">Search Chefs</span>
            </Button>
          </div>
        </motion.div>

        <div className="mx-auto mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-[var(--muted-foreground)]">
          <span>Popular:</span>
          {["Italian", "Japanese", "Wedding", "Private Dinner"].map((tag) => (
            <button
              key={tag}
              onClick={() => router.push(`/chefs?q=${encodeURIComponent(tag)}`)}
              className="rounded-full border border-[var(--border)] bg-[var(--card)] px-3 py-1 transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)]"
            >
              {tag}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
