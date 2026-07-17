"use client";

import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface RatingStarsProps {
  value: number;
  size?: number;
  showValue?: boolean;
  count?: number;
  interactive?: boolean;
  onChange?: (value: number) => void;
  className?: string;
}

export function RatingStars({
  value,
  size = 16,
  showValue = false,
  count,
  interactive = false,
  onChange,
  className,
}: RatingStarsProps) {
  return (
    <div className={cn("flex items-center gap-1", className)}>
      <div className="flex items-center">
        {Array.from({ length: 5 }).map((_, i) => {
          const filled = i < Math.round(value);
          const Wrapper = interactive ? "button" : "span";
          return (
            <Wrapper
              key={i}
              type={interactive ? "button" : undefined}
              onClick={interactive ? () => onChange?.(i + 1) : undefined}
              className={cn(interactive && "cursor-pointer transition-transform hover:scale-110")}
              aria-label={interactive ? `Rate ${i + 1} stars` : undefined}
            >
              <Star
                width={size}
                height={size}
                className={cn(
                  filled ? "fill-[var(--accent)] text-[var(--accent)]" : "fill-transparent text-[var(--muted-foreground)]"
                )}
              />
            </Wrapper>
          );
        })}
      </div>
      {showValue && (
        <span className="text-sm font-semibold text-[var(--foreground)]">{value.toFixed(1)}</span>
      )}
      {count !== undefined && (
        <span className="text-xs text-[var(--muted-foreground)]">({count})</span>
      )}
    </div>
  );
}
