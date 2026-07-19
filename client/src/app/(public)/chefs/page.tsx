"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { SlidersHorizontal, Search, X } from "lucide-react";
import { ChefCard, ChefCardSkeleton } from "@/components/shared/chef-card";
import { ChefFilters, defaultFilters, Filters } from "@/components/chefs/chef-filters";
import { NoResults } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { getChefs } from "@/services/chefs.service";
import type { Chef } from "@/types";

type SortKey = "popularity" | "rating" | "price-asc" | "price-desc";

function ChefsContent() {
  const params = useSearchParams();
  const [loading, setLoading] = React.useState(true);
  const [query, setQuery] = React.useState(params.get("q") || params.get("location") || "");
  const [sort, setSort] = React.useState<SortKey>("popularity");
  const [filters, setFilters] = React.useState<Filters>(() => ({
    ...defaultFilters,
    cuisines: params.get("cuisine") ? [params.get("cuisine")!] : [],
    eventTypes: params.get("event") ? [params.get("event")!] : [],
  }));

  const [chefs, setChefs] = React.useState<Chef[]>([]);

  React.useEffect(() => {
    setLoading(true);
    const params: Record<string, any> = {};
    if (query) params.q = query;
    if (filters.cuisines.length) params.cuisines = filters.cuisines.join(",");
    if (filters.eventTypes.length) params.eventTypes = filters.eventTypes.join(",");
    if (filters.minRating > 1) params.minRating = filters.minRating;
    if (filters.minExperience > 0) params.minExperience = filters.minExperience;
    if (filters.priceRange[0] > 0 || filters.priceRange[1] < 500) {
      params.minPrice = filters.priceRange[0];
      params.maxPrice = filters.priceRange[1];
    }
    if (filters.availableOnly) params.available = true;
    params.sort = sort;

    getChefs(params)
      .then((res) => { setChefs(res.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [filters, sort, query]);

  const reset = () => { setFilters(defaultFilters); setQuery(""); };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Find your chef</h1>
        <p className="mt-1 text-[var(--muted-foreground)]">
          {loading ? "Searching…" : `${chefs.length} chefs available`} for your next event
        </p>
      </div>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, cuisine, or city…"
            className="pl-10"
          />
          {query && (
            <button onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
            <SelectTrigger className="w-[190px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="popularity">Popularity</SelectItem>
              <SelectItem value="rating">Rating</SelectItem>
              <SelectItem value="price-asc">Price: Low to High</SelectItem>
              <SelectItem value="price-desc">Price: High to Low</SelectItem>
            </SelectContent>
          </Select>

          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" className="lg:hidden">
                <SlidersHorizontal className="h-4 w-4" /> Filters
              </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[85vh] overflow-y-auto">
              <DialogTitle className="sr-only">Filters</DialogTitle>
              <ChefFilters filters={filters} onChange={setFilters} onReset={reset} />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-20 rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-premium">
            <ChefFilters filters={filters} onChange={setFilters} onReset={reset} />
          </div>
        </aside>

        <div>
          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => <ChefCardSkeleton key={i} />)}
            </div>
          ) : chefs.length === 0 ? (
            <NoResults onReset={reset} />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {chefs.map((chef, i) => <ChefCard key={chef.id} chef={chef} index={i} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ChefsPage() {
  return (
    <React.Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-8">Loading…</div>}>
      <ChefsContent />
    </React.Suspense>
  );
}
