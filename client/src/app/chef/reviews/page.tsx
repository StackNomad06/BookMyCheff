"use client";

import * as React from "react";
import Image from "next/image";
import { Reply, Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { StatCard } from "@/components/dashboard/stat-card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { RatingStars } from "@/components/shared/rating-stars";
import { formatDate } from "@/lib/utils";
import { Review, Chef } from "@/types";
import { getChefReviews, getChefById } from "@/services/chefs.service";

export default function ChefReviewsPage() {
  const [chef, setChef] = React.useState<Chef | null>(null);
  const [reviews, setReviews] = React.useState<(Review & { reply?: any })[]>([]);

  React.useEffect(() => {
    getChefById("current")
      .then((res) => {
        const c = res.data as unknown as Chef;
        setChef(c);
        return getChefReviews(c.id);
      })
      .then((res) => setReviews(res.data as any))
      .catch(() => {});
  }, []);
  const [replyingTo, setReplyingTo] = React.useState<string | null>(null);
  const [replyText, setReplyText] = React.useState("");

  const avg = (reviews.reduce((a, r) => a + r.rating, 0) / reviews.length).toFixed(1);

  const submitReply = (id: string) => {
    setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, reply: replyText } : r)));
    setReplyingTo(null);
    setReplyText("");
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Review Management</h2>
        <p className="text-[var(--muted-foreground)]">Respond to feedback and monitor your ratings.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={Star} label="Average rating" value={`${avg} / 5`} accent="accent" index={0} />
        <StatCard icon={Star} label="Total reviews" value={reviews.length} index={1} />
        <StatCard icon={Reply} label="Awaiting reply" value={reviews.filter((r) => !r.reply).length} accent="primary" index={2} />
      </div>

      <div className="space-y-4">
        {reviews.map((r) => (
          <Card key={r.id}>
            <CardContent className="p-5">
              <div className="flex items-start gap-3">
                <Image src={r.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(r.author)}&size=128&background=random&color=fff&rounded=true`} alt={r.author} width={44} height={44} className="h-11 w-11 rounded-full object-cover" />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold">{r.author}</p>
                    <span className="text-xs text-[var(--muted-foreground)]">{formatDate(r.date)}</span>
                  </div>
                  <div className="mt-0.5 flex items-center gap-2">
                    <RatingStars value={r.rating} size={14} />
                    <Badge variant="secondary" className="text-[10px]">{r.eventType}</Badge>
                  </div>
                  <p className="mt-2 text-sm text-[var(--muted-foreground)]">{r.comment}</p>

                  {r.reply ? (
                    <div className="mt-3 rounded-xl bg-[var(--secondary)] p-3">
                      <p className="text-xs font-semibold">You replied</p>
                      <p className="mt-0.5 text-sm text-[var(--muted-foreground)]">{r.reply}</p>
                    </div>
                  ) : replyingTo === r.id ? (
                    <div className="mt-3 space-y-2">
                      <Textarea rows={2} value={replyText} onChange={(e) => setReplyText(e.target.value)} placeholder="Write a reply…" />
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => submitReply(r.id)} disabled={!replyText}>Send reply</Button>
                        <Button size="sm" variant="ghost" onClick={() => setReplyingTo(null)}>Cancel</Button>
                      </div>
                    </div>
                  ) : (
                    <Button size="sm" variant="outline" className="mt-3" onClick={() => setReplyingTo(r.id)}>
                      <Reply className="h-4 w-4" /> Reply
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
