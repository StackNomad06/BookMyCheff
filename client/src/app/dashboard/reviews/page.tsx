"use client";

import * as React from "react";
import Image from "next/image";
import { Loader2, Send } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { RatingStars } from "@/components/shared/rating-stars";
import { formatDate } from "@/lib/utils";
import { getBookings } from "@/services/bookings.service";
import { getMyReviews, createReview } from "@/services/reviews.service";
import { getChefById } from "@/services/chefs.service";
import type { Booking, Review, Chef } from "@/types";

export default function ReviewsPage() {
  const [completed, setCompleted] = React.useState<Booking[]>([]);
  const [myReviews, setMyReviews] = React.useState<(Review & { chef?: Chef })[]>([]);
  const [chefCache, setChefCache] = React.useState<Record<string, Chef>>({});
  const [rating, setRating] = React.useState(5);
  const [text, setText] = React.useState("");
  const [selected, setSelected] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [done, setDone] = React.useState(false);

  React.useEffect(() => {
    getBookings("completed").then((res) => {
      setCompleted(res.data);
      if (res.data.length) setSelected(res.data[0].id);
    }).catch(() => {});
    getMyReviews().then(async (res) => {
      const enriched: (Review & { chef?: Chef })[] = [];
      for (const r of res.data) {
        try {
          const { data } = await getChefById(r.chefId);
          enriched.push({ ...r, chef: data as unknown as Chef });
        } catch {
          enriched.push(r);
        }
      }
      setMyReviews(enriched.slice(0, 3));
    }).catch(() => {});
  }, []);

  const submit = async () => {
    setSubmitting(true);
    try {
      await createReview(selected, rating, text);
      setDone(true);
      setText("");
    } catch {
      // ignore
    } finally {
      setSubmitting(false);
    }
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
            {myReviews.map((r) => {
              const chef = r.chef;
              return (
                <div key={r.id} className="rounded-xl border border-[var(--border)] p-4">
                  <div className="flex items-center gap-3">
                    {chef && <Image src={chef.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(chef.name)}&size=128&background=random&color=fff&rounded=true`} alt={chef.name} width={40} height={40} className="h-10 w-10 rounded-full object-cover" />}
                    <div className="flex-1">
                      <p className="text-sm font-semibold">{chef?.name ?? "Chef"}</p>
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
