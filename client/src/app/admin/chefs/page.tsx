"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { MoreVertical, ExternalLink } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RatingStars } from "@/components/shared/rating-stars";
import { formatCurrency } from "@/lib/utils";
import { getChefs } from "@/services/chefs.service";
import type { Chef } from "@/types";

export default function AdminChefsPage() {
  const [chefs, setChefs] = React.useState<Chef[]>([]);

  React.useEffect(() => {
    getChefs({ limit: 100 }).then((res) => setChefs(res.data)).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Chef Management</h2>
        <p className="text-[var(--muted-foreground)]">All chefs registered on the platform.</p>
      </div>

      <Card>
        <CardHeader><CardTitle>All chefs ({chefs.length})</CardTitle></CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] text-left text-[var(--muted-foreground)]">
                  <th className="px-6 py-3 font-medium">Chef</th>
                  <th className="px-6 py-3 font-medium">Location</th>
                  <th className="px-6 py-3 font-medium">Rating</th>
                  <th className="px-6 py-3 font-medium">Price</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {chefs.map((c) => (
                  <tr key={c.id} className="hover:bg-[var(--secondary)]">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <Image src={c.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(c.name)}&size=128&background=random&color=fff&rounded=true`} alt={c.name} width={36} height={36} className="h-9 w-9 rounded-full object-cover" />
                        <div>
                          <p className="font-medium">{c.name}</p>
                          <p className="text-xs text-[var(--muted-foreground)]">{c.specialization}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-[var(--muted-foreground)]">{c.location}</td>
                    <td className="px-6 py-4"><RatingStars value={c.rating} size={13} showValue /></td>
                    <td className="px-6 py-4 font-semibold">{formatCurrency(c.startingPrice)}</td>
                    <td className="px-6 py-4"><Badge variant={c.verified ? "success" : "warning"}>{c.verified ? "Verified" : "Pending"}</Badge></td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="outline" size="sm" asChild><Link href={`/chefs/${c.id}`}><ExternalLink className="h-4 w-4" /> View</Link></Button>
                        <Button variant="ghost" size="icon"><MoreVertical className="h-4 w-4" /></Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
