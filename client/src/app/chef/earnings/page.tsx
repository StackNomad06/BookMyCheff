"use client";

import * as React from "react";
import { DollarSign, Wallet, TrendingUp, Download } from "lucide-react";
import { StatCard } from "@/components/dashboard/stat-card";
import { RevenueChart } from "@/components/dashboard/charts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import { api } from "@/lib/api";

export default function EarningsPage() {
  const [payments, setPayments] = React.useState<any[]>([]);

  React.useEffect(() => {
    api.get("/bookings/payments").then(({ data }) => setPayments(data.data ?? data)).catch(() => {});
  }, []);

  const total = payments.reduce((a: number, p: any) => a + p.amount, 0);
  const available = payments.filter((p: any) => p.status === "paid").reduce((a: number, p: any) => a + p.amount, 0);
  const pendingTotal = payments.filter((p: any) => p.status === "pending").reduce((a: number, p: any) => a + p.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Earnings</h2>
          <p className="text-[var(--muted-foreground)]">Track revenue, withdrawals, and payment records.</p>
        </div>
        <Button disabled={available <= 0}><Wallet className="h-4 w-4" /> Withdraw {formatCurrency(available)}</Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={DollarSign} label="Total earnings" value={formatCurrency(total)} accent="success" index={0} />
        <StatCard icon={Wallet} label="Available balance" value={formatCurrency(available)} index={1} />
        <StatCard icon={TrendingUp} label="Pending payout" value={formatCurrency(pendingTotal)} accent="accent" index={2} />
      </div>

      <Card>
        <CardHeader><CardTitle>Revenue analytics</CardTitle></CardHeader>
        <CardContent><RevenueChart data={[]} /></CardContent>
      </Card>

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Payment records</CardTitle>
          <Button variant="outline" size="sm"><Download className="h-4 w-4" /> Export</Button>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] text-left text-[var(--muted-foreground)]">
                  <th className="px-6 py-3 font-medium">Event</th>
                  <th className="px-6 py-3 font-medium">Date</th>
                  <th className="px-6 py-3 font-medium">Amount</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium text-right">Invoice</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {payments.length === 0 && (
                  <tr><td colSpan={5} className="px-6 py-8 text-center text-sm text-[var(--muted-foreground)]">No payment records yet.</td></tr>
                )}
                {payments.map((p: any) => (
                  <tr key={p.id} className="hover:bg-[var(--secondary)]">
                    <td className="px-6 py-4 font-medium">{p.description}</td>
                    <td className="px-6 py-4 text-[var(--muted-foreground)]">{formatDate(p.date)}</td>
                    <td className="px-6 py-4 font-semibold">{formatCurrency(p.amount)}</td>
                    <td className="px-6 py-4">
                      <Badge variant={p.status === "paid" ? "success" : p.status === "pending" ? "warning" : "secondary"} className="capitalize">{p.status}</Badge>
                    </td>
                    <td className="px-6 py-4 text-right"><Button variant="ghost" size="sm"><Download className="h-4 w-4" /></Button></td>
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
