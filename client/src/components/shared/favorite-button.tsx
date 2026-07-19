"use client";

import { Heart } from "lucide-react";
import { motion } from "framer-motion";
import { useFavoritesStore } from "@/store/favorites-store";
import { cn } from "@/lib/utils";

export function FavoriteButton({ chefId, className }: { chefId: string; className?: string }) {
  const { ids, toggle } = useFavoritesStore();
  const active = ids.includes(chefId);

  return (
    <motion.button
      whileTap={{ scale: 0.8 }}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(chefId);
      }}
      aria-label={active ? "Remove from favorites" : "Add to favorites"}
      className={cn(
        "grid h-9 w-9 place-items-center rounded-full glass shadow-premium transition-colors",
        className
      )}
    >
      <Heart
        className={cn(
          "h-4.5 w-4.5 transition-colors",
          active ? "fill-[var(--error)] text-[var(--error)]" : "text-[var(--foreground)]"
        )}
      />
    </motion.button>
  );
}
