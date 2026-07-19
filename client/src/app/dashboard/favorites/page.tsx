"use client";

import * as React from "react";
import { HeartOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { ChefCard } from "@/components/shared/chef-card";
import { EmptyState } from "@/components/shared/states";
import { getFavorites } from "@/services/favorites.service";
import { getChefById } from "@/services/chefs.service";
import type { Chef } from "@/types";

export default function FavoritesPage() {
  const router = useRouter();
  const [saved, setSaved] = React.useState<Chef[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    getFavorites()
      .then(async (res) => {
        const chefs = await Promise.allSettled(
          res.data.map((f) => getChefById(f.chefId))
        );
        setSaved(
          chefs
            .filter((r) => r.status === "fulfilled")
            .map((r) => (r as PromiseFulfilledResult<any>).value.data as Chef)
        );
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Saved Chefs</h2>
        <p className="text-[var(--muted-foreground)]">Your favorite chefs, ready to book anytime.</p>
      </div>
      {saved.length ? (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {saved.map((c, i) => <ChefCard key={c.id} chef={c} index={i} />)}
        </div>
      ) : (
        <EmptyState icon={HeartOff} title="No saved chefs yet" description="Tap the heart on any chef to save them here." action={{ label: "Discover chefs", onClick: () => router.push("/chefs") }} />
      )}
    </div>
  );
}
