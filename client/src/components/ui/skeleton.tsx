import { cn } from "@/lib/utils";

function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-lg bg-[color-mix(in_srgb,var(--muted-foreground)_15%,transparent)]",
        className
      )}
      {...props}
    />
  );
}

export { Skeleton };
