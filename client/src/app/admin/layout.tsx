"use client";

import {
  LayoutDashboard, Users, ChefHat, ShieldCheck, CalendarDays,
  AlertTriangle, BarChart3, FileText,
} from "lucide-react";
import { DashboardShell, NavItem } from "@/components/dashboard/dashboard-shell";

const nav: { section?: string; items: NavItem[] }[] = [
  {
    section: "Overview",
    items: [
      { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
      { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
    ],
  },
  {
    section: "Management",
    items: [
      { label: "Users", href: "/admin/users", icon: Users },
      { label: "Chefs", href: "/admin/chefs", icon: ChefHat },
      { label: "Verification", href: "/admin/verification", icon: ShieldCheck, badge: 3 },
      { label: "Bookings", href: "/admin/bookings", icon: CalendarDays },
    ],
  },
  {
    section: "Operations",
    items: [
      { label: "Complaints", href: "/admin/complaints", icon: AlertTriangle, badge: 2 },
      { label: "Content", href: "/admin/content", icon: FileText },
    ],
  },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell nav={nav} title="Super Admin">
      {children}
    </DashboardShell>
  );
}
