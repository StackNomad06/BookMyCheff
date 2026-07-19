"use client";

import * as React from "react";
import Image from "next/image";
import { Loader2, Send } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { RatingStars } from "@/components/shared/rating-stars";
import { BOOKINGS, REVIEWS, CHEFS } from "@/lib/mock-data";
import { formatDate, sleep } from "@/lib/utils";

export default function ReviewsPage() {
  const completed = BOOKINGS.filter((b) => b.status === "completed");
  const myReviews = REVIEWS.filter((r) => r.author === "Emma Thompson").slice(0, 3);
  const [rating, setRating] = React.useState(5);
  const [text, setText] = React.useState("");
  const [selected, setSelected] = React.useState(completed[0]?.id ?? "");
  const [submitting, setSubmitting] = React.useState(false);
  const [done, setDone] = React.useState(false);

  const submit = async () => {
    setSubmitting(true);
    await sleep(800);
    setSubmitting(false);
    setDone(true);
    setText("");
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Reviews & Ratings</h2>
        <p className="text-[var(--muted-foreground)]">Share your experience and view your past reviews.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Leave a review</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {done ? (
              <div className="rounded-xl bg-[color-mix(in_srgb,var(--success)_12%,transparent)] p-4 text-sm text-[var(--success)]">
                Thank you! Your review has been submitted.
              </div>
            ) : (
              <>
                <div>
                  <label className="mb-1.5 block text-sm font-medium">Select a completed booking</label>
                  <select
                    value={selected}
                    onChange={(e) => setSelected(e.target.value)}
                    className="h-11 w-full rounded-lg border border-[var(--input)] bg-[var(--card)] px-3 text-sm"
                  >
                    {completed.map((b) => (
                      <option key={b.id} value={b.id}>{b.chefName} — {b.eventType}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium">Your rating</label>
                  <RatingStars value={rating} interactive onChange={setRating} size={28} />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium">Your review</label>
                  <Textarea rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder="How was your experience?" />
                </div>
                <Button onClick={submit} disabled={submitting || !text}>
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Submit review
                </Button>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Your review history</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {myReviews.map((r, i) => {
              const chef = CHEFS.find((c) => c.id === r.chefId) ?? CHEFS[i];
              return (
                <div key={r.id} className="rounded-xl border border-[var(--border)] p-4">
                  <div className="flex items-center gap-3">
                    <Image src={chef.avatar} alt={chef.name} width={40} height={40} className="h-10 w-10 rounded-full object-cover" />
                    <div className="flex-1">
                      <p className="text-sm font-semibold">{chef.name}</p>
                      <RatingStars value={r.rating} size={13} />
                    </div>
                    <Badge variant="secondary" className="text-[10px]">{r.eventType}</Badge>
                  </div>
                  <p className="mt-2 text-sm text-[var(--muted-foreground)]">{r.comment}</p>
                  <p className="mt-1 text-xs text-[var(--muted-foreground)]">{formatDate(r.date)}</p>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
