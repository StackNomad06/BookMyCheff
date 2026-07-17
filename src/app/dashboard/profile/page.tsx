"use client";

import Image from "next/image";
import { Camera, Phone, MapPin } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuthStore } from "@/store/auth-store";

export default function ProfilePage() {
  const user = useAuthStore((s) => s.user);
  if (!user) return null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Profile</h2>
        <p className="text-[var(--muted-foreground)]">Manage your personal information.</p>
      </div>

      <Card>
        <CardContent className="flex flex-col items-center gap-4 p-6 sm:flex-row">
          <div className="relative">
            <Image src={user.avatar} alt={user.name} width={88} height={88} className="h-22 w-22 rounded-2xl object-cover" />
            <button className="absolute -bottom-1 -right-1 grid h-8 w-8 place-items-center rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] shadow-premium">
              <Camera className="h-4 w-4" />
            </button>
          </div>
          <div className="text-center sm:text-left">
            <p className="text-xl font-bold">{user.name}</p>
            <p className="text-[var(--muted-foreground)]">{user.email}</p>
            <div className="mt-2 flex flex-wrap justify-center gap-4 text-sm text-[var(--muted-foreground)] sm:justify-start">
              <span className="inline-flex items-center gap-1"><Phone className="h-4 w-4" /> {user.phone}</span>
              <span className="inline-flex items-center gap-1"><MapPin className="h-4 w-4" /> {user.location}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Personal information</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5"><Label>Full name</Label><Input defaultValue={user.name} /></div>
            <div className="space-y-1.5"><Label>Email</Label><Input defaultValue={user.email} type="email" /></div>
            <div className="space-y-1.5"><Label>Phone</Label><Input defaultValue={user.phone} /></div>
            <div className="space-y-1.5"><Label>Location</Label><Input defaultValue={user.location} /></div>
          </div>
          <div className="space-y-1.5">
            <Label>Bio</Label>
            <Textarea placeholder="Tell chefs a little about yourself and your dining preferences…" rows={4} />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline">Cancel</Button>
            <Button>Save changes</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
