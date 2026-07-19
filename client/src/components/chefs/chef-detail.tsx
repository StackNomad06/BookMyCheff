"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  MapPin, Briefcase, Clock, CheckCircle2, Award, MessageCircle,
  Calendar, Share2, ChefHat, Sparkles, ShieldCheck,
} from "lucide-react";
import { Chef, Review } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RatingStars } from "@/components/shared/rating-stars";
import { FavoriteButton } from "@/components/shared/favorite-button";
import { formatCurrency, formatDate, cn } from "@/lib/utils";
import { getChefReviews } from "@/services/chefs.service";

export function ChefDetail({ chef }: { chef: Chef }) {
  const [reviews, setReviews] = React.useState<(Review & { reply?: { text: string; createdAt: string } | null })[]>([]);

  React.useEffect(() => {
    getChefReviews(chef.id)
      .then((res) => setReviews(res.data as any))
      .catch(() => {});
  }, [chef.id]);
  const [selectedPkg, setSelectedPkg] = React.useState(chef.packages.find((p) => p.popular)?.id ?? chef.packages[0].id);

  const ratingDist = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => Math.round(r.rating) === star).length,
  }));

  return (
    <div>
      {/* Hero */}
      <div className="relative h-64 w-full overflow-hidden sm:h-80">
        <Image
          src={chef.coverImage || `https://picsum.photos/seed/${chef.id}/1200/500.jpg`}
          alt={chef.name}
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative -mt-20 flex flex-col gap-4 sm:-mt-24 sm:flex-row sm:items-end">
          <Image
            src={chef.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(chef.name)}&size=256&background=random&color=fff&rounded=true`}
            alt={chef.name}
            width={140}
            height={140}
            className="h-32 w-32 rounded-2xl border-4 border-[var(--background)] object-cover shadow-premium-lg sm:h-36 sm:w-36"
          />
          <div className="flex flex-1 flex-col gap-4 pb-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold sm:text-3xl">{chef.name}</h1>
                {chef.verified && (
                  <Badge variant="success" className="gap-1"><ShieldCheck className="h-3.5 w-3.5" /> Verified</Badge>
                )}
              </div>
              <p className="mt-1 text-[var(--muted-foreground)]">{chef.specialization}</p>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[var(--muted-foreground)]">
                <RatingStars value={chef.rating} showValue count={chef.reviewCount} />
                <span className="inline-flex items-center gap-1"><MapPin className="h-4 w-4" /> {chef.location}</span>
                <span className="inline-flex items-center gap-1"><Briefcase className="h-4 w-4" /> {chef.experienceYears} yrs</span>
              </div>
            </div>
            <div className="flex gap-2">
              <FavoriteButton chefId={chef.id} className="h-11 w-11" />
              <Button variant="outline" size="icon" className="h-11 w-11"><Share2 className="h-4 w-4" /></Button>
              <Button variant="outline" asChild>
                <Link href="/dashboard/chat"><MessageCircle className="h-4 w-4" /> Message</Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Quick stats */}
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { icon: Sparkles, label: "Events done", value: chef.completedEvents },
            { icon: Clock, label: "Response time", value: chef.responseTime },
            { icon: Award, label: "Rating", value: `${chef.rating} / 5` },
            { icon: ChefHat, label: "Experience", value: `${chef.experienceYears} yrs` },
          ].map((s) => (
            <Card key={s.label}>
              <CardContent className="flex items-center gap-3 p-4">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-[var(--primary)]">
                  <s.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-lg font-bold leading-tight">{s.value}</p>
                  <p className="text-xs text-[var(--muted-foreground)]">{s.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-10 grid gap-8 pb-16 lg:grid-cols-[1fr_360px]">
          <div>
            <Tabs defaultValue="about">
              <TabsList className="flex w-full flex-wrap">
                <TabsTrigger value="about">About</TabsTrigger>
                <TabsTrigger value="portfolio">Portfolio</TabsTrigger>
                <TabsTrigger value="experience">Experience</TabsTrigger>
                <TabsTrigger value="reviews">Reviews</TabsTrigger>
              </TabsList>

              <TabsContent value="about" className="space-y-8">
                <section>
                  <h3 className="mb-2 text-lg font-semibold">Biography</h3>
                  <p className="leading-relaxed text-[var(--muted-foreground)]">{chef.bio}</p>
                </section>
                <section>
                  <h3 className="mb-3 text-lg font-semibold">Cuisine expertise</h3>
                  <div className="flex flex-wrap gap-2">
                    {chef.cuisines.map((c) => <Badge key={c} variant="secondary">{c}</Badge>)}
                  </div>
                </section>
                <section>
                  <h3 className="mb-3 text-lg font-semibold">Specialties</h3>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {chef.specialties.map((s) => (
                      <div key={s} className="flex items-center gap-2 text-sm">
                        <CheckCircle2 className="h-4 w-4 text-[var(--success)]" /> {s}
                      </div>
                    ))}
                  </div>
                </section>
                <section>
                  <h3 className="mb-3 text-lg font-semibold">Certifications</h3>
                  <div className="space-y-3">
                    {chef.certifications.map((c) => (
                      <div key={c.id} className="flex items-center gap-3 rounded-xl border border-[var(--border)] p-3">
                        <Award className="h-5 w-5 text-[var(--accent)]" />
                        <div>
                          <p className="text-sm font-semibold">{c.name}</p>
                          <p className="text-xs text-[var(--muted-foreground)]">{c.issuer} · {c.year}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </TabsContent>

              <TabsContent value="portfolio">
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {chef.portfolio.map((img, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.05 }}
                      className="relative aspect-square overflow-hidden rounded-xl"
                    >
                      <Image src={img} alt={`Dish ${i + 1}`} fill className="object-cover transition-transform hover:scale-110" />
                    </motion.div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="experience">
                <div className="relative space-y-6 border-l-2 border-[var(--border)] pl-6">
                  {chef.experience.map((e) => (
                    <div key={e.id} className="relative">
                      <span className="absolute -left-[31px] top-1 grid h-4 w-4 place-items-center rounded-full border-2 border-[var(--primary)] bg-[var(--background)]" />
                      <p className="text-sm font-semibold">{e.role} · {e.place}</p>
                      <p className="text-xs text-[var(--muted-foreground)]">
                        {e.startYear} – {e.endYear ?? "Present"}
                      </p>
                      <p className="mt-1 text-sm text-[var(--muted-foreground)]">{e.description}</p>
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="reviews" className="space-y-6">
                <Card>
                  <CardContent className="grid gap-6 p-6 sm:grid-cols-[auto_1fr]">
                    <div className="text-center sm:border-r sm:border-[var(--border)] sm:pr-6">
                      <p className="text-4xl font-bold">{chef.rating}</p>
                      <RatingStars value={chef.rating} className="mt-1 justify-center" />
                      <p className="mt-1 text-xs text-[var(--muted-foreground)]">{chef.reviewCount} reviews</p>
                    </div>
                    <div className="space-y-1.5">
                      {ratingDist.map((d) => (
                        <div key={d.star} className="flex items-center gap-2 text-sm">
                          <span className="w-3">{d.star}</span>
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--secondary)]">
                            <div className="h-full bg-[var(--accent)]" style={{ width: `${reviews.length ? (d.count / reviews.length) * 100 : 0}%` }} />
                          </div>
                          <span className="w-6 text-right text-xs text-[var(--muted-foreground)]">{d.count}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <div className="space-y-4">
                  {reviews.map((r) => (
                    <Card key={r.id}>
                      <CardContent className="p-5">
                        <div className="flex items-start gap-3">
                          <Image src={r.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(r.author)}&size=128&background=random&color=fff&rounded=true`} alt={r.author} width={40} height={40} className="h-10 w-10 rounded-full object-cover" />
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <p className="text-sm font-semibold">{r.author}</p>
                              <span className="text-xs text-[var(--muted-foreground)]">{formatDate(r.date)}</span>
                            </div>
                            <div className="mt-0.5 flex items-center gap-2">
                              <RatingStars value={r.rating} size={13} />
                              <Badge variant="secondary" className="text-[10px]">{r.eventType}</Badge>
                            </div>
                            <p className="mt-2 text-sm text-[var(--muted-foreground)]">{r.comment}</p>
                            {r.reply && (
                              <div className="mt-3 rounded-xl bg-[var(--secondary)] p-3">
                                <p className="text-xs font-semibold">{chef.name} replied</p>
                                <p className="mt-0.5 text-sm text-[var(--muted-foreground)]">{typeof r.reply === "object" ? (r.reply as any).text : r.reply}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </div>

          {/* Booking sidebar */}
          <aside>
            <div className="sticky top-20 space-y-4">
              <Card>
                <CardContent className="p-5">
                  <p className="text-sm text-[var(--muted-foreground)]">Packages</p>
                  <div className="mt-3 space-y-2.5">
                    {chef.packages.map((pkg) => (
                      <button
                        key={pkg.id}
                        onClick={() => setSelectedPkg(pkg.id)}
                        className={cn(
                          "w-full rounded-xl border p-3 text-left transition-all",
                          selectedPkg === pkg.id
                            ? "border-[var(--primary)] bg-[color-mix(in_srgb,var(--primary)_8%,transparent)]"
                            : "border-[var(--border)]"
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold">{pkg.name}</span>
                          {pkg.popular && <Badge variant="accent" className="text-[10px]">Popular</Badge>}
                        </div>
                        <p className="text-xs text-[var(--muted-foreground)]">{pkg.description}</p>
                        <p className="mt-1 font-bold">
                          {formatCurrency(pkg.pricePerPerson)}
                          <span className="text-xs font-normal text-[var(--muted-foreground)]">/guest · {pkg.courses} courses</span>
                        </p>
                      </button>
                    ))}
                  </div>

                  <Button className="mt-4 w-full" size="lg" asChild>
                    <Link href={`/booking/${chef.id}?package=${selectedPkg}`}>
                      <Calendar className="h-4 w-4" /> Book Now
                    </Link>
                  </Button>
                  <p className="mt-3 text-center text-xs text-[var(--muted-foreground)]">
                    Free cancellation up to 48h before
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5">
                  <p className="mb-3 text-sm font-semibold">Available for</p>
                  <div className="flex flex-wrap gap-2">
                    {chef.eventTypes.map((e) => <Badge key={e} variant="outline">{e}</Badge>)}
                  </div>
                </CardContent>
              </Card>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
