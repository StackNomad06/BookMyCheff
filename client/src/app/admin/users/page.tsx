"use client";

import * as React from "react";
import Image from "next/image";
import { Search, Ban, CheckCircle2, MoreVertical } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

const PLATFORM_USERS = [
  { id: "u1", name: "Emma Thompson", email: "emma@example.com", role: "customer", status: "active", avatar: "/placeholder.svg", joined: "2025-01-15" },
  { id: "u2", name: "Marcus Chen", email: "marcus@example.com", role: "chef", status: "active", avatar: "/placeholder.svg", joined: "2024-11-20" },
  { id: "u3", name: "Sofia Rodriguez", email: "sofia@example.com", role: "customer", status: "suspended", avatar: "/placeholder.svg", joined: "2025-03-08" },
  { id: "u4", name: "James Wilson", email: "james@example.com", role: "chef", status: "active", avatar: "/placeholder.svg", joined: "2024-09-12" },
  { id: "u5", name: "Priya Patel", email: "priya@example.com", role: "customer", status: "active", avatar: "/placeholder.svg", joined: "2025-02-28" },
];

export default function AdminUsersPage() {
  const [users, setUsers] = React.useState(PLATFORM_USERS);
  const [query, setQuery] = React.useState("");

  const filtered = users.filter((u) =>
    `${u.name} ${u.email} ${u.role}`.toLowerCase().includes(query.toLowerCase())
  );

  const toggleStatus = (id: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, status: u.status === "active" ? "suspended" : "active" } : u))
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">User Management</h2>
        <p className="text-[var(--muted-foreground)]">View, suspend, and manage platform users.</p>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search users…" className="pl-10" />
        </div>
        <Badge variant="secondary">{filtered.length} users</Badge>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] text-left text-[var(--muted-foreground)]">
                  <th className="px-6 py-3 font-medium">User</th>
                  <th className="px-6 py-3 font-medium">Role</th>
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
                        <Image src={u.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}&size=128&background=random&color=fff&rounded=true`} alt={u.name} width={36} height={36} className="h-9 w-9 rounded-full object-cover" />
                        <div>
                          <p className="font-medium">{u.name}</p>
                          <p className="text-xs text-[var(--muted-foreground)]">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 capitalize">{u.role}</td>
                    <td className="px-6 py-4 text-[var(--muted-foreground)]">{formatDate(u.joined)}</td>
                    <td className="px-6 py-4">
                      <Badge variant={u.status === "active" ? "success" : "error"} className="capitalize">{u.status}</Badge>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => toggleStatus(u.id)}
                        >
                          {u.status === "active" ? <Ban className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
                          {u.status === "active" ? "Suspend" : "Activate"}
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
