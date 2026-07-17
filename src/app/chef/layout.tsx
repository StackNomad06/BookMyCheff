"use client";

import {
  LayoutDashboard, CalendarDays, CalendarClock, DollarSign,
  Star, Bell, MessageSquare, User,
} from "lucide-react";
import { DashboardShell, NavItem } from "@/components/dashboard/dashboard-shell";

const nav: { section?: string; items: NavItem[] }[] = [
  {
    section: "Overview",
    items: [
      { label: "Dashboard", href: "/chef/dashboard", icon: LayoutDashboard },
      { label: "Bookings", href: "/chef/bookings", icon: CalendarDays, badge: 1 },
      { label: "Availability", href: "/chef/availability", icon: CalendarClock },
      { label: "Earnings", href: "/chef/earnings", icon: DollarSign },
    ],
  },
  {
    section: "Engagement",
    items: [
      { label: "Reviews", href: "/chef/reviews", icon: Star },
      { label: "Messages", href: "/chef/chat", icon: MessageSquare, badge: 3 },
      { label: "Notifications", href: "/chef/notifications", icon: Bell },
    ],
  },
  {
    section: "Account",
    items: [{ label: "My Profile", href: "/chef/profile", icon: User }],
  },
];

export default function ChefLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell nav={nav} title="Chef Dashboard">
      {children}
    </DashboardShell>
  );
}
