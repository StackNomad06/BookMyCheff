"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

const toggles = [
  { label: "Email notifications", desc: "Booking updates and receipts", on: true },
  { label: "SMS notifications", desc: "Text alerts for confirmations", on: false },
  { label: "Marketing emails", desc: "Offers, new chefs, and news", on: true },
  { label: "Push notifications", desc: "Real-time updates in-app", on: true },
];

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Settings</h2>
        <p className="text-[var(--muted-foreground)]">Manage your preferences and account security.</p>
      </div>

      <Card>
        <CardHeader><CardTitle>Notifications</CardTitle></CardHeader>
        <CardContent className="space-y-1">
          {toggles.map((t, i) => (
            <div key={t.label}>
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-medium">{t.label}</p>
                  <p className="text-xs text-[var(--muted-foreground)]">{t.desc}</p>
                </div>
                <Switch defaultChecked={t.on} />
              </div>
              {i < toggles.length - 1 && <Separator />}
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Security</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5"><Label>Current password</Label><Input type="password" placeholder="••••••••" /></div>
            <div />
            <div className="space-y-1.5"><Label>New password</Label><Input type="password" placeholder="••••••••" /></div>
            <div className="space-y-1.5"><Label>Confirm password</Label><Input type="password" placeholder="••••••••" /></div>
          </div>
          <Button>Update password</Button>
        </CardContent>
      </Card>

      <Card className="border-[color-mix(in_srgb,var(--error)_40%,transparent)]">
        <CardHeader><CardTitle className="text-[var(--error)]">Danger zone</CardTitle></CardHeader>
        <CardContent className="flex items-center justify-between">
          <p className="text-sm text-[var(--muted-foreground)]">Permanently delete your account and all data.</p>
          <Button variant="destructive">Delete account</Button>
        </CardContent>
      </Card>
    </div>
  );
}
