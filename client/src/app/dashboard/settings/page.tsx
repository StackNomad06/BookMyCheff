"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Loader2 } from "lucide-react";
import { changePassword, deleteAccount } from "@/services/profile.service";

const toggles = [
  { label: "Email notifications", desc: "Booking updates and receipts", on: true },
  { label: "SMS notifications", desc: "Text alerts for confirmations", on: false },
  { label: "Marketing emails", desc: "Offers, new chefs, and news", on: true },
  { label: "Push notifications", desc: "Real-time updates in-app", on: true },
];

export default function SettingsPage() {
  const [pwChanging, setPwChanging] = React.useState(false);
  const [pwDone, setPwDone] = React.useState(false);

  const handlePassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPwChanging(true);
    setPwDone(false);
    const fd = new FormData(e.currentTarget);
    try {
      await changePassword(fd.get("current") as string, fd.get("new") as string);
      setPwDone(true);
      e.currentTarget.reset();
    } catch { /* ignore */ } finally {
      setPwChanging(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete your account? This cannot be undone.")) return;
    try {
      await deleteAccount();
      window.location.href = "/";
    } catch { /* ignore */ }
  };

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
        <form onSubmit={handlePassword}>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5"><Label>Current password</Label><Input name="current" type="password" placeholder="••••••••" required /></div>
              <div />
              <div className="space-y-1.5"><Label>New password</Label><Input name="new" type="password" placeholder="••••••••" required /></div>
              <div className="space-y-1.5"><Label>Confirm password</Label><Input name="confirm" type="password" placeholder="••••••••" required /></div>
            </div>
            {pwDone && <p className="text-sm text-[var(--success)]">Password updated successfully.</p>}
            <Button type="submit" disabled={pwChanging}>
              {pwChanging && <Loader2 className="h-4 w-4 animate-spin" />}
              Update password
            </Button>
          </CardContent>
        </form>
      </Card>

      <Card className="border-[color-mix(in_srgb,var(--error)_40%,transparent)]">
        <CardHeader><CardTitle className="text-[var(--error)]">Danger zone</CardTitle></CardHeader>
        <CardContent className="flex items-center justify-between">
          <p className="text-sm text-[var(--muted-foreground)]">Permanently delete your account and all data.</p>
          <Button variant="destructive" onClick={handleDelete}>Delete account</Button>
        </CardContent>
      </Card>
    </div>
  );
}
