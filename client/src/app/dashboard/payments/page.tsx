"use client";

import * as React from "react";
import { Download, CreditCard } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/dashboard/stat-card";
import { formatCurrency, formatDate } from "@/lib/utils";
import { api } from "@/lib/api";

const statusVariant: Record<string, "success" | "warning" | "secondary"> = { paid: "success", pending: "warning", refunded: "secondary" };

export default function PaymentsPage() {
  const [payments, setPayments] = React.useState<any[]>([]);

  React.useEffect(() => {
    api.get("/bookings/payments").then(({ data }) => setPayments(data.data ?? data)).catch(() => {});
  }, []);

  const totalPaid = payments.filter((p: any) => p.status === "paid").reduce((a: number, p: any) => a + p.amount, 0);
  const pending = payments.filter((p: any) => p.status === "pending").reduce((a: number, p: any) => a + p.amount, 0);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Payment History</h2>
        <p className="text-[var(--muted-foreground)]">View transactions and download invoices.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={CreditCard} label="Total paid" value={formatCurrency(totalPaid)} accent="success" index={0} />
        <StatCard icon={CreditCard} label="Pending" value={formatCurrency(pending)} accent="accent" index={1} />
        <StatCard icon={CreditCard} label="Transactions" value={payments.length} index={2} />
      </div>

      <Card>
        <CardHeader><CardTitle>Transactions</CardTitle></CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] text-left text-[var(--muted-foreground)]">
                  <th className="px-6 py-3 font-medium">Description</th>
                  <th className="px-6 py-3 font-medium">Date</th>
                  <th className="px-6 py-3 font-medium">Method</th>
                  <th className="px-6 py-3 font-medium">Amount</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium text-right">Invoice</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {payments.map((p: any) => (
                  <tr key={p.id} className="hover:bg-[var(--secondary)]">
                    <td className="px-6 py-4 font-medium">{p.description}</td>
                    <td className="px-6 py-4 text-[var(--muted-foreground)]">{formatDate(p.date)}</td>
                    <td className="px-6 py-4 text-[var(--muted-foreground)]">{p.method}</td>
                    <td className="px-6 py-4 font-semibold">{formatCurrency(p.amount)}</td>
                    <td className="px-6 py-4"><Badge variant={statusVariant[p.status]} className="capitalize">{p.status}</Badge></td>
                    <td className="px-6 py-4 text-right">
                      <Button variant="ghost" size="sm"><Download className="h-4 w-4" /> PDF</Button>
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
