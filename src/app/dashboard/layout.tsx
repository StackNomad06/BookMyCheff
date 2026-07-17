"use client";

import {
  LayoutDashboard, CalendarDays, History, Heart, User, Bell,
  CreditCard, MessageSquare, Settings, Star,
} from "lucide-react";
import { DashboardShell, NavItem } from "@/components/dashboard/dashboard-shell";

const nav: { section?: string; items: NavItem[] }[] = [
  {
    section: "Overview",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { label: "My Bookings", href: "/dashboard/bookings", icon: CalendarDays, badge: 2 },
      { label: "Booking History", href: "/dashboard/history", icon: History },
    ],
  },
  {
    section: "Manage",
    items: [
      { label: "Saved Chefs", href: "/dashboard/favorites", icon: Heart },
      { label: "Messages", href: "/dashboard/chat", icon: MessageSquare, badge: 2 },
      { label: "Reviews", href: "/dashboard/reviews", icon: Star },
      { label: "Payments", href: "/dashboard/payments", icon: CreditCard },
      { label: "Notifications", href: "/dashboard/notifications", icon: Bell },
    ],
  },
  {
    section: "Account",
    items: [
      { label: "Profile", href: "/dashboard/profile", icon: User },
      { label: "Settings", href: "/dashboard/settings", icon: Settings },
    ],
  },
];

export default function CustomerDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell nav={nav} title="Customer Portal">
      {children}
    </DashboardShell>
  );
}
