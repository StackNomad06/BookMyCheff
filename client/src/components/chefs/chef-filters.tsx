"use client";

import * as React from "react";
import { Star } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { formatCurrency } from "@/lib/utils";
import { getCuisines, getEventTypes } from "@/services/chefs.service";

export interface Filters {
  cuisines: string[];
  eventTypes: string[];
  minRating: number;
  minExperience: number;
  priceRange: [number, number];
  availableOnly: boolean;
}

export const defaultFilters: Filters = {
  cuisines: [],
  eventTypes: [],
  minRating: 0,
  minExperience: 0,
  priceRange: [50, 250],
  availableOnly: false,
};

export function ChefFilters({
  filters,
  onChange,
  onReset,
}: {
  filters: Filters;
  onChange: (f: Filters) => void;
  onReset: () => void;
}) {
  const [cuisines, setCuisines] = React.useState<{ name: string }[]>([]);
  const [eventTypes, setEventTypes] = React.useState<{ name: string }[]>([]);

  React.useEffect(() => {
    import("@/services/chefs.service").then((mod) => {
      mod.getCuisines().then((res) => setCuisines(res.data)).catch(() => {});
      mod.getEventTypes().then((res) => setEventTypes(res.data)).catch(() => {});
    });
  }, []);

  const toggleCuisine = (value: string) => {
    onChange({
      ...filters,
      cuisines: filters.cuisines.includes(value) ? [] : [value],
    });
  };
  const toggleEventType = (value: string) => {
    const set = new Set(filters.eventTypes);
    if (set.has(value)) set.delete(value);
    else set.add(value);
    onChange({ ...filters, eventTypes: Array.from(set) });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Filters</h3>
        <Button variant="ghost" size="sm" onClick={onReset}>Clear all</Button>
      </div>

      <div className="flex items-center justify-between rounded-xl bg-[var(--secondary)] p-3">
        <Label htmlFor="avail" className="cursor-pointer">Available now only</Label>
        <Switch id="avail" checked={filters.availableOnly} onCheckedChange={(v) => onChange({ ...filters, availableOnly: v })} />
      </div>

      <Separator />

      <div>
        <h4 className="mb-3 text-sm font-semibold">Price per guest</h4>
        <Slider
          min={50}
          max={250}
          step={5}
          value={filters.priceRange}
          onValueChange={(v) => onChange({ ...filters, priceRange: [v[0], v[1]] as [number, number] })}
        />
        <div className="mt-2 flex justify-between text-sm text-[var(--muted-foreground)]">
          <span>{formatCurrency(filters.priceRange[0])}</span>
          <span>{formatCurrency(filters.priceRange[1])}</span>
        </div>
      </div>

      <Separator />

      <div>
        <h4 className="mb-3 text-sm font-semibold">Cuisine</h4>
        <div className="space-y-2.5">
          {(cuisines.length ? cuisines : []).slice(0, 8).map((c) => (
            <label key={c.name} className="flex cursor-pointer items-center gap-2.5 text-sm">
              <Checkbox checked={filters.cuisines.includes(c.name)} onCheckedChange={() => toggleCuisine(c.name)} />
              <span>{c.name}</span>
            </label>
          ))}
        </div>
      </div>

      <Separator />

      <div>
        <h4 className="mb-3 text-sm font-semibold">Event type</h4>
        <div className="space-y-2.5">
          {(eventTypes.length ? eventTypes : []).map((e) => (
            <label key={e.name} className="flex cursor-pointer items-center gap-2.5 text-sm">
              <Checkbox checked={filters.eventTypes.includes(e.name)} onCheckedChange={() => toggleEventType(e.name)} />
              <span>{e.name}</span>
            </label>
          ))}
        </div>
      </div>

      <Separator />

      <div>
        <h4 className="mb-3 text-sm font-semibold">Minimum rating</h4>
        <div className="flex flex-wrap gap-2">
          {[0, 3, 4, 4.5].map((r) => (
            <button
              key={r}
              onClick={() => onChange({ ...filters, minRating: r })}
              className={`flex items-center gap-1 rounded-lg border px-3 py-1.5 text-sm transition-colors ${filters.minRating === r
                  ? "border-[var(--primary)] bg-[color-mix(in_srgb,var(--primary)_10%,transparent)] text-[var(--primary)]"
                  : "border-[var(--border)]"
                }`}
            >
              {r === 0 ? "Any" : <>{r}+ <Star className="h-3.5 w-3.5 fill-[var(--accent)] text-[var(--accent)]" /></>}
            </button>
          ))}
        </div>
      </div>

      <Separator />

      <div>
        <h4 className="mb-3 text-sm font-semibold">Minimum experience</h4>
        <div className="flex flex-wrap gap-2">
          {[0, 5, 10, 15].map((y) => (
            <button
              key={y}
              onClick={() => onChange({ ...filters, minExperience: y })}
              className={`rounded-lg border px-3 py-1.5 text-sm transition-colors ${filters.minExperience === y
                  ? "border-[var(--primary)] bg-[color-mix(in_srgb,var(--primary)_10%,transparent)] text-[var(--primary)]"
                  : "border-[var(--border)]"
                }`}
            >
              {y === 0 ? "Any" : `${y}+ yrs`}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
