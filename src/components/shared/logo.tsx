import Link from "next/link";
import { ChefHat } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link href={href} className={cn("flex items-center gap-2", className)}>
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)] shadow-premium">
        <ChefHat className="h-5 w-5" />
      </span>
      <span className="text-lg font-bold tracking-tight">
        Chef<span className="text-[var(--primary)]">Connect</span>
      </span>
    </Link>
  );
}
