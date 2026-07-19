import Link from "next/link";
import { ChefHat } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <div className="mb-6 grid h-20 w-20 place-items-center rounded-3xl bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-[var(--primary)]">
        <ChefHat className="h-10 w-10" />
      </div>
      <h1 className="text-6xl font-bold tracking-tight">404</h1>
      <p className="mt-4 text-lg text-[var(--muted-foreground)]">
        We couldn&apos;t find the page you were looking for. The chef must have taken it off the menu.
      </p>
      <div className="mt-8 flex gap-3">
        <Button asChild><Link href="/">Back home</Link></Button>
        <Button variant="outline" asChild><Link href="/chefs">Find a chef</Link></Button>
      </div>
    </div>
  );
}
