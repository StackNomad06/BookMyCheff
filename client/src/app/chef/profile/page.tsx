"use client";

import * as React from "react";
import Image from "next/image";
import { Camera, Plus, X, Upload, Award } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import { getProfile } from "@/services/profile.service";

export default function ChefProfilePage() {
  const [chef, setChef] = React.useState<any>(null);
  const [specialties, setSpecialties] = React.useState<string[]>([]);
  const [newSpec, setNewSpec] = React.useState("");

  React.useEffect(() => {
    getProfile()
      .then((res) => {
        const data = res.data as any;
        setChef(data);
        if (data.specialties) setSpecialties(data.specialties);
      })
      .catch(() => {});
  }, []);

  if (!chef) return null;

  const addSpec = () => {
    if (newSpec.trim()) { setSpecialties((p) => [...p, newSpec.trim()]); setNewSpec(""); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Profile Management</h2>
        <p className="text-[var(--muted-foreground)]">Keep your public profile polished and up to date.</p>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="relative h-40 w-full overflow-hidden rounded-t-xl">
            <Image
              src={chef.coverImage || `https://picsum.photos/seed/${chef.id}/1200/500.jpg`}
              alt="cover"
              fill
              className="object-cover"
            />
            <Button size="sm" variant="outline" className="absolute right-4 top-4 bg-white/90 text-black hover:bg-white"><Camera className="h-4 w-4" /> Change cover</Button>
          </div>
          <div className="flex flex-col items-center gap-4 p-6 sm:flex-row">
            <div className="relative -mt-16">
              <Image
                src={chef.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(chef.name)}&size=256&background=random&color=fff&rounded=true`}
                alt={chef.name}
                width={96}
                height={96}
                className="h-24 w-24 rounded-2xl border-4 border-[var(--card)] object-cover"
              />
              <button className="absolute -bottom-1 -right-1 grid h-8 w-8 place-items-center rounded-full bg-[var(--primary)] text-[var(--primary-foreground)]"><Camera className="h-4 w-4" /></button>
            </div>
            <div>
              <p className="text-xl font-bold">{chef.name}</p>
              <p className="text-[var(--muted-foreground)]">{chef.specialization}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Basic information</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5"><Label>Display name</Label><Input defaultValue={chef.name} /></div>
            <div className="space-y-1.5"><Label>Specialization</Label><Input defaultValue={chef.specialization} /></div>
            <div className="space-y-1.5"><Label>Location</Label><Input defaultValue={chef.location} /></div>
            <div className="space-y-1.5"><Label>Bio</Label><Textarea rows={4} defaultValue={chef.bio} /></div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Specialties</CardTitle></CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {specialties.map((s) => (
                  <Badge key={s} variant="secondary" className="gap-1 pr-1">
                    {s}
                    <button onClick={() => setSpecialties((p) => p.filter((x) => x !== s))} className="rounded-full p-0.5 hover:bg-[var(--muted)]"><X className="h-3 w-3" /></button>
                  </Badge>
                ))}
              </div>
              <div className="mt-3 flex gap-2">
                <Input value={newSpec} onChange={(e) => setNewSpec(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addSpec()} placeholder="Add a specialty…" />
                <Button onClick={addSpec}><Plus className="h-4 w-4" /></Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Cuisines</CardTitle></CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {(chef.cuisines ?? []).map((c: string) => <Badge key={c}>{c}</Badge>)}
                <Button variant="outline" size="sm"><Plus className="h-4 w-4" /> Add cuisine</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Certifications</CardTitle>
            <Button variant="outline" size="sm"><Upload className="h-4 w-4" /> Upload</Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {(chef.certifications ?? []).map((c: any) => (
              <div key={c.id} className="flex items-center gap-3 rounded-xl border border-[var(--border)] p-3">
                <Award className="h-5 w-5 text-[var(--accent)]" />
                <div className="flex-1">
                  <p className="text-sm font-semibold">{c.name}</p>
                  <p className="text-xs text-[var(--muted-foreground)]">{c.issuer} · {c.year}</p>
                </div>
                <Badge variant="success">Verified</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Pricing packages</CardTitle>
            <Button variant="outline" size="sm"><Plus className="h-4 w-4" /> Add package</Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {(chef.packages ?? []).map((p: any) => (
              <div key={p.id} className="flex items-center justify-between rounded-xl border border-[var(--border)] p-3">
                <div>
                  <p className="text-sm font-semibold">{p.name} {p.popular && <Badge variant="accent" className="ml-1 text-[10px]">Popular</Badge>}</p>
                  <p className="text-xs text-[var(--muted-foreground)]">{p.courses} courses · min {p.minGuests} guests</p>
                </div>
                <p className="font-bold">{formatCurrency(p.pricePerPerson)}<span className="text-xs font-normal text-[var(--muted-foreground)]">/guest</span></p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end gap-2">
        <Button variant="outline">Cancel</Button>
        <Button>Save profile</Button>
      </div>
    </div>
  );
}
