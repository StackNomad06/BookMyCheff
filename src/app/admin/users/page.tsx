"use client";

import * as React from "react";
import Image from "next/image";
import { Search, Ban, CheckCircle2, MoreVertical } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { PLATFORM_USERS } from "@/lib/mock-data";
import { formatDate } from "@/lib/utils";
import { User } from "@/types";

export default function AdminUsersPage() {
  const [users, setUsers] = React.useState<User[]>(PLATFORM_USERS);
  const [q, setQ] = React.useState("");

  const toggle = (id: string) =>
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, status: u.status === "blocked" ? "active" : "blocked" } : u)));

  const filtered = users.filter((u) => `${u.name} ${u.email}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">User Management</h2>
        <p className="text-[var(--muted-foreground)]">View, block, and manage customer accounts.</p>
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>All users ({filtered.length})</CardTitle>
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search users…" className="pl-9" />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] text-left text-[var(--muted-foreground)]">
                  <th className="px-6 py-3 font-medium">User</th>
                  <th className="px-6 py-3 font-medium">Location</th>
                  <th className="px-6 py-3 font-medium">Joined</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {filtered.map((u) => (
                  <tr key={u.id} className="hover:bg-[var(--secondary)]">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <Image src={u.avatar} alt={u.name} width={36} height={36} className="h-9 w-9 rounded-full object-cover" />
                        <div>
                          <p className="font-medium">{u.name}</p>
                          <p className="text-xs text-[var(--muted-foreground)]">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-[var(--muted-foreground)]">{u.location}</td>
                    <td className="px-6 py-4 text-[var(--muted-foreground)]">{formatDate(u.createdAt)}</td>
                    <td className="px-6 py-4">
                      <Badge variant={u.status === "active" ? "success" : "error"} className="capitalize">{u.status}</Badge>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant={u.status === "blocked" ? "success" : "outline"} size="sm" onClick={() => toggle(u.id)}>
                          {u.status === "blocked" ? <><CheckCircle2 className="h-4 w-4" /> Unblock</> : <><Ban className="h-4 w-4" /> Block</>}
                        </Button>
                        <Button variant="ghost" size="icon"><MoreVertical className="h-4 w-4" /></Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
