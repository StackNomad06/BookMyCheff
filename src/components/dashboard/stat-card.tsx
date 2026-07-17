"use client";

import { motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function StatCard({
  icon: Icon,
  label,
  value,
  trend,
  index = 0,
  accent = "primary",
}: {
  icon: LucideIcon;
  label: string;
  value: string | number;
  trend?: { value: string; up: boolean };
  index?: number;
  accent?: "primary" | "success" | "accent" | "error";
}) {
  const accentMap = {
    primary: "bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-[var(--primary)]",
    success: "bg-[color-mix(in_srgb,var(--success)_15%,transparent)] text-[var(--success)]",
    accent: "bg-[color-mix(in_srgb,var(--accent)_20%,transparent)] text-[#b45309] dark:text-[var(--accent)]",
    error: "bg-[color-mix(in_srgb,var(--error)_15%,transparent)] text-[var(--error)]",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.06 }}
    >
      <Card>
        <CardContent className="p-5">
          <div className="flex items-start justify-between">
            <div className={cn("grid h-11 w-11 place-items-center rounded-xl", accentMap[accent])}>
              <Icon className="h-5 w-5" />
            </div>
            {trend && (
              <span className={cn(
                "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold",
                trend.up ? "bg-[color-mix(in_srgb,var(--success)_15%,transparent)] text-[var(--success)]" : "bg-[color-mix(in_srgb,var(--error)_15%,transparent)] text-[var(--error)]"
              )}>
                {trend.up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                {trend.value}
              </span>
            )}
          </div>
          <p className="mt-4 text-2xl font-bold">{value}</p>
          <p className="text-sm text-[var(--muted-foreground)]">{label}</p>
        </CardContent>
      </Card>
    </motion.div>
  );
}
