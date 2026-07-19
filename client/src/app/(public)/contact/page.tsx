"use client";

import * as React from "react";
import { Mail, Phone, MapPin, Send, Loader2, MessageSquare } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { contact } from "@/services/public.service";

const info = [
  { icon: Mail, label: "Email", value: "hello@chefconnect.com" },
  { icon: Phone, label: "Phone", value: "+1 (555) 010-2030" },
  { icon: MapPin, label: "Office", value: "500 Culinary Ave, New York, NY" },
];

export default function ContactPage() {
  const formRef = React.useRef<HTMLFormElement>(null);
  const [sent, setSent] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const fd = new FormData(e.currentTarget as HTMLFormElement);
    try {
      await contact(
        fd.get("name") as string,
        fd.get("email") as string,
        fd.get("subject") as string,
        fd.get("message") as string,
      );
      setSent(true);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <MessageSquare className="mx-auto mb-4 h-10 w-10 text-[var(--primary)]" />
        <h1 className="text-4xl font-bold tracking-tight">Get in touch</h1>
        <p className="mt-3 text-[var(--muted-foreground)]">
          Have a question or need help planning your event? We&apos;d love to hear from you.
        </p>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_1.5fr]">
        <div className="space-y-4">
          {info.map((i) => (
            <Card key={i.label}>
              <CardContent className="flex items-center gap-4 p-5">
                <div className="grid h-11 w-11 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-[var(--primary)]">
                  <i.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm text-[var(--muted-foreground)]">{i.label}</p>
                  <p className="font-semibold">{i.value}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardContent className="p-6">
            {sent ? (
              <div className="flex h-full min-h-64 flex-col items-center justify-center text-center">
                <div className="mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-[color-mix(in_srgb,var(--success)_15%,transparent)]">
                  <Send className="h-7 w-7 text-[var(--success)]" />
                </div>
                <h3 className="text-xl font-bold">Message sent!</h3>
                <p className="mt-1 text-[var(--muted-foreground)]">We&apos;ll get back to you within 24 hours.</p>
              </div>
            ) : (
              <form ref={formRef} onSubmit={submit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5"><Label>Name</Label><Input name="name" required placeholder="Your name" /></div>
                  <div className="space-y-1.5"><Label>Email</Label><Input name="email" required type="email" placeholder="you@example.com" /></div>
                </div>
                <div className="space-y-1.5"><Label>Subject</Label><Input name="subject" required placeholder="How can we help?" /></div>
                <div className="space-y-1.5"><Label>Message</Label><Textarea name="message" required rows={5} placeholder="Tell us more…" /></div>
                <Button type="submit" disabled={loading} className="w-full sm:w-auto">
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Send message
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
