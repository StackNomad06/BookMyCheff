"use client";

import { LucideIcon, SearchX, ServerCrash, Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface StateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: { label: string; onClick: () => void };
  className?: string;
}

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  className,
}: StateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border)] bg-[var(--card)] px-6 py-16 text-center",
        className
      )}
    >
      <div className="mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-[var(--secondary)]">
        <Icon className="h-7 w-7 text-[var(--muted-foreground)]" />
      </div>
      <h3 className="text-lg font-semibold">{title}</h3>
      {description && (
        <p className="mt-1 max-w-sm text-sm text-[var(--muted-foreground)]">{description}</p>
      )}
      {action && (
        <Button className="mt-5" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </div>
  );
}

export function NoResults({ onReset }: { onReset?: () => void }) {
  return (
    <EmptyState
      icon={SearchX}
      title="No chefs match your filters"
      description="Try adjusting your filters or search for a different cuisine or location."
      action={onReset ? { label: "Clear filters", onClick: onReset } : undefined}
    />
  );
}

export function ErrorState({ onRetry }: { onRetry?: () => void }) {
  return (
    <EmptyState
      icon={ServerCrash}
      title="Something went wrong"
      description="We couldn't load this content. Please check your connection and try again."
      action={onRetry ? { label: "Retry", onClick: onRetry } : undefined}
    />
  );
}
