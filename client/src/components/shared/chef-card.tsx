"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { MapPin, Briefcase, Eye } from "lucide-react";
import { Chef } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RatingStars } from "./rating-stars";
import { FavoriteButton } from "./favorite-button";
import { formatCurrency } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

export function ChefCard({ chef, index = 0 }: { chef: Chef; index?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4, delay: (index % 4) * 0.06 }}
      className="group relative flex flex-col overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-premium transition-shadow hover:shadow-premium-lg"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        {chef.coverImage ? (
          <Image
            src={chef.coverImage}
            alt={chef.name}
            fill
            sizes="(max-width:768px) 100vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="h-full w-full bg-[var(--secondary)]" />
        )}
        <div className="absolute right-3 top-3 flex gap-2">
          <FavoriteButton chefId={chef.id} />
        </div>
        <div className="absolute left-3 top-3 flex gap-2">
          {chef.featured && <Badge variant="accent">Featured</Badge>}
          <Badge variant={chef.available ? "success" : "secondary"}>
            {chef.available ? "Available" : "Booked"}
          </Badge>
        </div>
        <Link
          href={`/chefs/${chef.id}`}
          className="absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-center bg-gradient-to-t from-black/70 to-transparent pb-3 pt-8 text-sm font-semibold text-white opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100"
        >
          <Eye className="mr-1.5 h-4 w-4" /> Quick View
        </Link>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            {chef.avatar ? (
              <Image
                src={chef.avatar}
                alt={chef.name}
                width={40}
                height={40}
                className="h-10 w-10 rounded-full object-cover ring-2 ring-[var(--card)]"
              />
            ) : (
              <div className="h-10 w-10 rounded-full bg-[var(--secondary)] ring-2 ring-[var(--card)]" />
            )}
            <div>
              <Link href={`/chefs/${chef.id}`} className="font-semibold leading-tight hover:text-[var(--primary)]">
                {chef.name}
              </Link>
              <p className="text-xs text-[var(--muted-foreground)]">{chef.specialization}</p>
            </div>
          </div>
        </div>

        <div className="mt-3">
          <RatingStars value={chef.rating} showValue count={chef.reviewCount} />
        </div>

        <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--muted-foreground)]">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" /> {chef.location}
          </span>
          <span className="inline-flex items-center gap-1">
            <Briefcase className="h-3.5 w-3.5" /> {chef.experienceYears} yrs exp
          </span>
        </div>

        <div className="mt-4 flex items-end justify-between border-t border-[var(--border)] pt-3">
          <div>
            <p className="text-xs text-[var(--muted-foreground)]">Starting at</p>
            <p className="text-lg font-bold text-[var(--foreground)]">
              {formatCurrency(chef.startingPrice)}
              <span className="text-xs font-normal text-[var(--muted-foreground)]">/guest</span>
            </p>
          </div>
          <Button size="sm" asChild>
            <Link href={`/chefs/${chef.id}`}>View</Link>
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

export function ChefCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)]">
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="space-y-3 p-4">
        <div className="flex items-center gap-2.5">
          <Skeleton className="h-10 w-10 rounded-full" />
          <div className="space-y-1.5">
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="h-3 w-20" />
          </div>
        </div>
        <Skeleton className="h-3.5 w-24" />
        <Skeleton className="h-3 w-full" />
        <div className="flex items-center justify-between pt-2">
          <Skeleton className="h-8 w-20" />
          <Skeleton className="h-8 w-16 rounded-lg" />
        </div>
      </div>
    </div>
  );
}
