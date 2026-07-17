"use client";

import { Plus, Edit, Trash2, Image as ImageIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { TESTIMONIALS } from "@/lib/mock-data";

const FAQS = [
  { q: "How do I book a chef?", a: "Search, pick a chef and package, then follow the booking flow." },
  { q: "What's included in the price?", a: "Menu planning, groceries, cooking, serving, and cleanup." },
  { q: "Can I cancel a booking?", a: "Yes, free cancellation up to 48 hours before your event." },
];

export default function ContentPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Content Management</h2>
        <p className="text-[var(--muted-foreground)]">Manage homepage content, FAQs, testimonials, and banners.</p>
      </div>

      <Tabs defaultValue="homepage">
        <TabsList className="flex-wrap">
          <TabsTrigger value="homepage">Homepage</TabsTrigger>
          <TabsTrigger value="faq">FAQ</TabsTrigger>
          <TabsTrigger value="testimonials">Testimonials</TabsTrigger>
          <TabsTrigger value="banners">Banners</TabsTrigger>
        </TabsList>

        <TabsContent value="homepage">
          <Card>
            <CardHeader><CardTitle>Hero section</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5"><Label>Headline</Label><Input defaultValue="Book a world-class private chef for any occasion" /></div>
              <div className="space-y-1.5"><Label>Subheadline</Label><Textarea rows={2} defaultValue="From intimate dinners to grand weddings — discover top-rated chefs." /></div>
              <div className="flex justify-end"><Button>Save changes</Button></div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="faq">
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>FAQ items</CardTitle>
              <Button size="sm"><Plus className="h-4 w-4" /> Add FAQ</Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {FAQS.map((f, i) => (
                <div key={i} className="flex items-start justify-between gap-3 rounded-xl border border-[var(--border)] p-4">
                  <div>
                    <p className="font-medium">{f.q}</p>
                    <p className="text-sm text-[var(--muted-foreground)]">{f.a}</p>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon"><Edit className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon"><Trash2 className="h-4 w-4 text-[var(--error)]" /></Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="testimonials">
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>Testimonials</CardTitle>
              <Button size="sm"><Plus className="h-4 w-4" /> Add testimonial</Button>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              {TESTIMONIALS.map((t) => (
                <div key={t.id} className="rounded-xl border border-[var(--border)] p-4">
                  <div className="flex items-center justify-between">
                    <p className="font-medium">{t.name}</p>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon"><Edit className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon"><Trash2 className="h-4 w-4 text-[var(--error)]" /></Button>
                    </div>
                  </div>
                  <p className="mt-1 text-sm text-[var(--muted-foreground)]">“{t.quote}”</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="banners">
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>Promotional banners</CardTitle>
              <Button size="sm"><Plus className="h-4 w-4" /> New banner</Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {["Summer Special — 15% off", "Wedding Season Promo", "Corporate Catering Launch"].map((b, i) => (
                <div key={b} className="flex items-center gap-3 rounded-xl border border-[var(--border)] p-4">
                  <div className="grid h-12 w-16 place-items-center rounded-lg bg-[var(--secondary)]"><ImageIcon className="h-5 w-5 text-[var(--muted-foreground)]" /></div>
                  <div className="flex-1"><p className="font-medium">{b}</p><p className="text-xs text-[var(--muted-foreground)]">Homepage top banner</p></div>
                  <Badge variant={i === 0 ? "success" : "secondary"}>{i === 0 ? "Active" : "Draft"}</Badge>
                  <Button variant="ghost" size="icon"><Edit className="h-4 w-4" /></Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
