"use client";

import * as React from "react";
import { notFound } from "next/navigation";
import { Loader2 } from "lucide-react";
import { BookingWizard } from "@/components/booking/booking-wizard";
import { getChefById } from "@/services/chefs.service";
import type { Chef } from "@/types";

export default function BookingPage({ params }: { params: Promise<{ id: string }> }) {
  const [chef, setChef] = React.useState<Chef | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(false);
  const { id } = React.use(params);

  React.useEffect(() => {
    getChefById(id)
      .then((res) => { setChef(res.data as unknown as Chef); setLoading(false); })
      .catch(() => { setError(true); setLoading(false); });
  }, [id]);

  if (loading) return <div className="flex min-h-[50vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  if (error || !chef) notFound();
  return <BookingWizard chef={chef} />;
}
