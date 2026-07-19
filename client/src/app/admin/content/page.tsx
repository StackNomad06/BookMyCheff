"use client";

import * as React from "react";
import { Plus, Edit, Trash2, Image as ImageIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { getTestimonials } from "@/services/public.service";

const FAQS = [
  { q: "How do I book a chef?", a: "Search, pick a chef and package, then follow the booking flow." },
  { q: "What's included in the price?", a: "Menu planning, groceries, cooking, serving, and cleanup." },
  { q: "Can I customize the menu?", a: "Yes, you can add special requirements during booking." },
  { q: "What is the cancellation policy?", a: "Free cancellation up to 48 hours before." },
];

export default function ContentPage() {
  const [testimonials, setTestimonials] = React.useState<any[]>([]);

  React.useEffect(() => {
    getTestimonials().then((res) => setTestimonials(res.data)).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Content Management</h2>
        <p className="text-[var(--muted-foreground)]">Manage testimonials, FAQs, and other public content.</p>
      </div>

      <Tabs defaultValue="testimonials">
        <TabsList>
          <TabsTrigger value="testimonials">Testimonials ({testimonials.length})</TabsTrigger>
          <TabsTrigger value="faqs">FAQs ({FAQS.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="testimonials" className="space-y-4">
          <div className="flex justify-end">
            <Button size="sm"><Plus className="h-4 w-4" /> Add testimonial</Button>
          </div>
          {testimonials.map((t: any) => (
            <Card key={t.id}>
              <CardContent className="flex items-start justify-between p-5">
                <div className="flex items-start gap-4">
                  <div className="grid h-12 w-12 place-items-center rounded-xl bg-[var(--secondary)]">
                    <ImageIcon className="h-5 w-5 text-[var(--muted-foreground)]" />
                  </div>
                  <div>
                    <p className="font-semibold">{t.name}</p>
                    <p className="text-xs text-[var(--muted-foreground)]">{t.role}</p>
                    <p className="mt-1 max-w-xl text-sm text-[var(--muted-foreground)]">&ldquo;{t.quote}&rdquo;</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon"><Edit className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon"><Trash2 className="h-4 w-4" /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="faqs">
          <div className="flex justify-end">
            <Button size="sm"><Plus className="h-4 w-4" /> Add FAQ</Button>
          </div>
          <div className="mt-4 space-y-3">
            {FAQS.map((f, i) => (
              <Card key={i}>
                <CardContent className="flex items-start justify-between p-5">
                  <div>
                    <p className="font-semibold">{f.q}</p>
                    <p className="mt-1 text-sm text-[var(--muted-foreground)]">{f.a}</p>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon"><Edit className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon"><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
