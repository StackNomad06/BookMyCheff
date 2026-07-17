import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-[var(--primary)] text-[var(--primary-foreground)]",
        secondary:
          "border-transparent bg-[var(--secondary)] text-[var(--secondary-foreground)]",
        outline: "text-[var(--foreground)] border-[var(--border)]",
        success:
          "border-transparent bg-[color-mix(in_srgb,var(--success)_15%,transparent)] text-[var(--success)]",
        error:
          "border-transparent bg-[color-mix(in_srgb,var(--error)_15%,transparent)] text-[var(--error)]",
        accent:
          "border-transparent bg-[color-mix(in_srgb,var(--accent)_20%,transparent)] text-[#92400e] dark:text-[var(--accent)]",
        warning:
          "border-transparent bg-[color-mix(in_srgb,#f59e0b_15%,transparent)] text-[#b45309] dark:text-[#fbbf24]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
