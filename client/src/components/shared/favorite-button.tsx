"use client";

import * as React from "react";
import { Heart } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useFavoritesStore } from "@/store/favorites-store";
import { addFavorite, removeFavorite } from "@/services/favorites.service";

export function FavoriteButton({ chefId, className }: { chefId: string; className?: string }) {
  const { ids, toggle } = useFavoritesStore();
  const active = ids.includes(chefId);
  const [animating, setAnimating] = React.useState(false);

  return (
    <motion.button
      whileTap={{ scale: 0.8 }}
      onClick={async (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (animating) return;
        setAnimating(true);
        try {
          if (active) {
            await removeFavorite(chefId);
          } else {
            await addFavorite(chefId);
          }
          toggle(chefId);
        } catch {
          // revert silently
        } finally {
          setAnimating(false);
        }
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
