"use client";

import * as React from "react";
import Image from "next/image";
import { Check, X, FileText, ShieldCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/shared/states";
import { formatDate } from "@/lib/utils";
import { getChefs } from "@/services/chefs.service";

export default function VerificationPage() {
  const [pending, setPending] = React.useState<any[]>([]);

  React.useEffect(() => {
    getChefs({ verified: false }).then((res) => setPending(res.data)).catch(() => {});
  }, []);
  const act = (id: string) => setPending((prev) => prev.filter((c) => c.id !== id));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Chef Verification</h2>
        <p className="text-[var(--muted-foreground)]">Review documents and approve or reject applicants.</p>
      </div>

      {pending.length === 0 ? (
        <EmptyState icon={ShieldCheck} title="All caught up!" description="There are no pending chef verifications right now." />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {pending.map((c) => (
            <Card key={c.id}>
              <CardContent className="p-5">
                <div className="flex items-start gap-3">
                  <Image src={c.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(c.name)}&size=128&background=random&color=fff&rounded=true`} alt={c.name} width={52} height={52} className="h-13 w-13 rounded-xl object-cover" />
                  <div className="flex-1">
                    <p className="font-semibold">{c.name}</p>
                    <p className="text-sm text-[var(--muted-foreground)]">{c.specialization} · {c.location}</p>
                    <p className="text-xs text-[var(--muted-foreground)]">Submitted {formatDate(c.createdAt || c.submittedAt)}</p>
                  </div>
                  <Badge variant="warning">Pending</Badge>
                </div>

                <div className="mt-4">
                  <p className="mb-2 text-sm font-medium">Submitted documents</p>
                  <div className="space-y-2">
                    {(c.documents ?? ["Identity Document", "Food Safety Certification"]).map((doc: string) => (
                      <div key={doc} className="flex items-center justify-between rounded-lg border border-[var(--border)] p-2.5">
                        <span className="inline-flex items-center gap-2 text-sm"><FileText className="h-4 w-4 text-[var(--primary)]" /> {doc}</span>
                        <Button variant="ghost" size="sm">Preview</Button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex gap-2 border-t border-[var(--border)] pt-4">
                  <Button variant="success" size="sm" className="flex-1" onClick={() => act(c.id)}><Check className="h-4 w-4" /> Approve</Button>
                  <Button variant="destructive" size="sm" className="flex-1" onClick={() => act(c.id)}><X className="h-4 w-4" /> Reject</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
