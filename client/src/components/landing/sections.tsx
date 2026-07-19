"use client";

import Link from "next/link";
import Image from "next/image";
import * as React from "react";
import { motion } from "framer-motion";
import {
  Search,
  CalendarCheck,
  ChefHat,
  Sparkles,
  ShieldCheck,
  Clock,
  Award,
} from "lucide-react";
import { SectionHeader } from "@/components/shared/section-header";
import { ChefCard } from "@/components/shared/chef-card";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { RatingStars } from "@/components/shared/rating-stars";
import { useRouter } from "next/navigation";
import { getChefs } from "@/services/chefs.service";
import { getTestimonials } from "@/services/public.service";
import type { Chef } from "@/types";

export function FeaturedChefs() {
  const [chefs, setChefs] = React.useState<Chef[]>([]);

  React.useEffect(() => {
    getChefs({ featured: true, limit: 8 })
      .then((res) => setChefs(res.data))
      .catch(() => {});
  }, []);

  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <SectionHeader
          align="left"
          eyebrow="Top Rated"
          title="Featured chefs near you"
          description="Handpicked culinary talent with outstanding reviews and unforgettable menus."
        />
        <Button variant="outline" asChild>
          <Link href="/chefs">View all chefs</Link>
        </Button>
      </div>
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {chefs.slice(0, 8).map((chef, i) => (
          <ChefCard key={chef.id} chef={chef} index={i} />
        ))}
      </div>
    </section>
  );
}

export function PopularCuisines() {
  const router = useRouter();
  const [cuisines, setCuisines] = React.useState<{ name: string; count: number }[]>([]);

  React.useEffect(() => {
    getChefs({ limit: 1 })
      .then((res) => {
        if (res.facets?.cuisines) setCuisines(res.facets.cuisines);
      })
      .catch(() => {});
  }, []);

  const display = cuisines.length ? cuisines : [
    { name: "Italian", count: 0 }, { name: "Asian", count: 0 },
    { name: "BBQ", count: 0 }, { name: "Mexican", count: 0 },
    { name: "French", count: 0 },
  ];

  return (
    <section className="bg-[var(--card)] py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Explore"
          title="Popular cuisines"
          description="Browse chefs by the cuisine you're craving for your next event."
        />
        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {display.map((c, i) => (
            <motion.button
              key={c.name}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3, delay: (i % 5) * 0.05 }}
              whileHover={{ y: -4 }}
              onClick={() => router.push(`/chefs?cuisine=${c.name}`)}
              className="flex flex-col items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-6 text-center shadow-premium transition-shadow hover:shadow-premium-lg"
            >
              
              <span className="font-semibold">{c.name}</span>
              <span className="text-xs text-[var(--muted-foreground)]">{c.count || 0} chefs</span>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}

const STEPS = [
  { icon: Search, title: "Discover chefs", desc: "Search by cuisine, location, and event type. Compare menus, reviews, and pricing." },
  { icon: CalendarCheck, title: "Book instantly", desc: "Pick your date, guest count, and package. Secure your chef in a few taps." },
  { icon: ChefHat, title: "Enjoy the experience", desc: "Your chef arrives, cooks, serves, and cleans up. You just savor every bite." },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <SectionHeader
        eyebrow="Simple & Seamless"
        title="How ChefConnect works"
        description="From discovery to dessert — booking a private chef has never been easier."
      />
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {STEPS.map((s, i) => (
          <motion.div
            key={s.title}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: i * 0.1 }}
          >
            <Card className="relative h-full p-7">
              <span className="absolute right-6 top-6 text-5xl font-bold text-[color-mix(in_srgb,var(--primary)_12%,transparent)]">
                0{i + 1}
              </span>
              <div className="mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-[var(--primary)]">
                <s.icon className="h-7 w-7" />
              </div>
              <h3 className="text-xl font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm text-[var(--muted-foreground)]">{s.desc}</p>
            </Card>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

const STATS = [
  { value: "1,200+", label: "Verified Chefs", icon: ChefHat },
  { value: "25,000+", label: "Events Catered", icon: Sparkles },
  { value: "4.9/5", label: "Average Rating", icon: Award },
  { value: "50+", label: "Cities Covered", icon: ShieldCheck },
];

export function Stats() {
  return (
    <section className="bg-[var(--foreground)] py-16 text-[var(--background)]">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 sm:px-6 lg:grid-cols-4 lg:px-8">
        {STATS.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: i * 0.08 }}
            className="text-center"
          >
            <s.icon className="mx-auto mb-3 h-8 w-8 text-[var(--accent)]" />
            <p className="text-3xl font-bold sm:text-4xl">{s.value}</p>
            <p className="mt-1 text-sm opacity-70">{s.label}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

export function Testimonials() {
  const [testimonials, setTestimonials] = React.useState<{ id: string; name: string; role: string; avatar: string; rating: number; quote: string }[]>([]);

  React.useEffect(() => {
    getTestimonials()
      .then((res) => setTestimonials(res.data))
      .catch(() => {});
  }, []);

  const display = testimonials.length ? testimonials : [];

  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <SectionHeader
        eyebrow="Loved by hosts"
        title="What our customers say"
        description="Real stories from people who created magical moments with ChefConnect."
      />
      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {display.map((t, i) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: i * 0.08 }}
          >
            <Card className="flex h-full flex-col p-6">
              <RatingStars value={t.rating} />
              <p className="mt-4 flex-1 text-sm leading-relaxed text-[var(--foreground)]">
                &ldquo;{t.quote}&rdquo;
              </p>
              <div className="mt-6 flex items-center gap-3">
                <Image
                  src={t.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(t.name)}&size=128&background=8B5CF6&color=fff&rounded=true`}
                  alt={t.name}
                  width={40}
                  height={40}
                  className="h-10 w-10 rounded-full object-cover"
                />
                <div>
                  <p className="text-sm font-semibold">{t.name}</p>
                  <p className="text-xs text-[var(--muted-foreground)]">{t.role}</p>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

export function CtaBanner() {
  return (
    <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[var(--primary)] to-[var(--primary-hover)] px-8 py-14 text-center text-white shadow-premium-lg sm:px-16"
      >
        <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-10 -left-10 h-48 w-48 rounded-full bg-[var(--accent)]/30 blur-2xl" />
        <h2 className="relative text-3xl font-bold text-balance sm:text-4xl">
          Ready to create an unforgettable experience?
        </h2>
        <p className="relative mx-auto mt-3 max-w-xl text-white/90">
          Join thousands of hosts who trust ChefConnect for their special moments. Your perfect chef is just a click away.
        </p>
        <div className="relative mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button size="lg" variant="accent" asChild>
            <Link href="/chefs">Find Your Chef</Link>
          </Button>
          <Button size="lg" variant="outline" className="border-white/40 bg-white/10 text-white hover:bg-white/20" asChild>
            <Link href="/register">Become a Chef</Link>
          </Button>
        </div>
        <div className="relative mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-sm text-white/80">
          <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4" /> Verified chefs</span>
          <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4" /> Instant booking</span>
          <span className="inline-flex items-center gap-1.5"><Award className="h-4 w-4" /> Best price guarantee</span>
        </div>
      </motion.div>
    </section>
  );
}
