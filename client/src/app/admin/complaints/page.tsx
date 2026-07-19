"use client";

import * as React from "react";
import { AlertTriangle, Check } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatDate } from "@/lib/utils";
import { api } from "@/lib/api";

const statusVariant: Record<string, "error" | "warning" | "success"> = { open: "error", "in-progress": "warning", resolved: "success" } as const;

export default function ComplaintsPage() {
  const [items, setItems] = React.useState<any[]>([]);

  React.useEffect(() => {
    api.get("/complaints").then(({ data }) => setItems(data.data ?? data)).catch(() => {});
  }, []);
  const advance = (id: string) =>
    setItems((prev) => prev.map((c) => (c.id === id ? { ...c, status: c.status === "open" ? "in-progress" : "resolved" } : c)));

  const render = (list: any[]) => (
    <div className="space-y-4">
      {list.map((c) => (
        <Card key={c.id}>
          <CardContent className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--error)_12%,transparent)] text-[var(--error)]">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold">{c.subject}</p>
                  <p className="text-sm text-[var(--muted-foreground)]">{c.from} → {c.against}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="capitalize">{c.category}</Badge>
                <Badge variant={statusVariant[c.status]} className="capitalize">{c.status}</Badge>
              </div>
            </div>
            <p className="mt-3 text-sm text-[var(--muted-foreground)]">{c.description}</p>
            <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3">
              <span className="text-xs text-[var(--muted-foreground)]">Reported {formatDate(c.date)}</span>
              {c.status !== "resolved" && (
                <Button size="sm" variant="outline" onClick={() => advance(c.id)}>
                  <Check className="h-4 w-4" /> {c.status === "open" ? "Start review" : "Mark resolved"}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Complaint Management</h2>
        <p className="text-[var(--muted-foreground)]">Track and resolve customer and chef complaints.</p>
      </div>

      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">All ({items.length})</TabsTrigger>
          <TabsTrigger value="customer">Customer</TabsTrigger>
          <TabsTrigger value="chef">Chef</TabsTrigger>
        </TabsList>
        <TabsContent value="all">{render(items)}</TabsContent>
        <TabsContent value="customer">{render(items.filter((c) => c.category === "customer"))}</TabsContent>
        <TabsContent value="chef">{render(items.filter((c) => c.category === "chef"))}</TabsContent>
      </Tabs>
    </div>
  );
}
