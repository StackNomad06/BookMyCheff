"use client";

import * as React from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <div className="mb-6 grid h-20 w-20 place-items-center rounded-3xl bg-[color-mix(in_srgb,var(--error)_12%,transparent)] text-[var(--error)]">
        <AlertTriangle className="h-10 w-10" />
      </div>
      <h1 className="text-3xl font-bold tracking-tight">Something went wrong</h1>
      <p className="mt-4 text-[var(--muted-foreground)]">
        An unexpected error occurred. Please try again — our kitchen is on it.
      </p>
      <Button className="mt-8" onClick={reset}>Try again</Button>
    </div>
  );
}
