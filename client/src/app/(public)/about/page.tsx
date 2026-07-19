import { ChefHat, Heart, Sparkles, ShieldCheck, Target, Users } from "lucide-react";
import { SectionHeader } from "@/components/shared/section-header";
import { Stats } from "@/components/landing/sections";
import { Card, CardContent } from "@/components/ui/card";

export const metadata = { title: "About Us" };

const values = [
  { icon: Heart, title: "Passion for food", desc: "We believe every meal is an opportunity to create joy and connection." },
  { icon: ShieldCheck, title: "Trust & safety", desc: "Every chef is verified, background-checked, and insured for your peace of mind." },
  { icon: Sparkles, title: "Unforgettable moments", desc: "We obsess over the details so your event feels effortless and magical." },
  { icon: Target, title: "Fair & transparent", desc: "Clear pricing, honest reviews, and no hidden fees — ever." },
];

export default function AboutPage() {
  return (
    <div>
      <section className="bg-gradient-to-b from-[color-mix(in_srgb,var(--accent)_15%,transparent)] to-[var(--background)] py-20">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-[var(--card)] px-4 py-1.5 text-sm shadow-premium">
            <ChefHat className="h-4 w-4 text-[var(--primary)]" /> Our Story
          </span>
          <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl">
            Bringing restaurant-quality dining into every home
          </h1>
          <p className="mt-5 text-lg text-[var(--muted-foreground)]">
            ChefConnect was founded with a simple mission: make it effortless to book world-class private chefs for any occasion. We connect talented culinary professionals with hosts who want to create unforgettable experiences.
          </p>
        </div>
      </section>

      <Stats />

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeader eyebrow="What we stand for" title="Our core values" description="The principles that guide everything we do at ChefConnect." />
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((v) => (
            <Card key={v.title}>
              <CardContent className="p-6">
                <div className="mb-4 grid h-12 w-12 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-[var(--primary)]">
                  <v.icon className="h-6 w-6" />
                </div>
                <h3 className="font-semibold">{v.title}</h3>
                <p className="mt-1 text-sm text-[var(--muted-foreground)]">{v.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="bg-[var(--card)] py-20">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <Users className="mx-auto mb-4 h-10 w-10 text-[var(--primary)]" />
          <h2 className="text-3xl font-bold">Built by food lovers, for food lovers</h2>
          <p className="mt-4 text-[var(--muted-foreground)]">
            Our team spans culinary experts, engineers, and hospitality veterans across 50+ cities. Together, we&apos;re redefining how the world experiences private dining — one unforgettable meal at a time.
          </p>
        </div>
      </section>
    </div>
  );
}
