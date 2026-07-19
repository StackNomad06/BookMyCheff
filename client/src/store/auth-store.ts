"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { User, UserRole } from "@/types";
import { CURRENT_USER } from "@/lib/mock-data";
import { avatarImage } from "@/lib/images";
import { initials } from "@/lib/utils";

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string, role?: UserRole) => Promise<void>;
  register: (name: string, email: string, password: string, role?: UserRole) => Promise<void>;
  logout: () => void;
  setRole: (role: UserRole) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      login: async (email, _password, role = "customer") => {
        await new Promise((r) => setTimeout(r, 600));
        const name = email.split("@")[0].replace(/[._]/g, " ") || "Alex Johnson";
        const user: User = {
          ...CURRENT_USER,
          email,
          role,
          name: role === "customer" ? CURRENT_USER.name : name.replace(/\b\w/g, (c) => c.toUpperCase()),
          avatar: avatarImage(40, initials(name)),
        };
        set({ user, token: "mock.jwt.token", isAuthenticated: true });
      },
      register: async (name, email, _password, role = "customer") => {
        await new Promise((r) => setTimeout(r, 700));
        const user: User = {
          id: `user-${Date.now()}`,
          name,
          email,
          role,
          avatar: avatarImage(40, initials(name)),
          location: "New York, NY",
          createdAt: new Date().toISOString(),
        };
        set({ user, token: "mock.jwt.token", isAuthenticated: true });
      },
      logout: () => set({ user: null, token: null, isAuthenticated: false }),
      setRole: (role) => {
        const u = get().user;
        if (u) set({ user: { ...u, role } });
      },
    }),
    { name: "chefconnect-auth" }
  )
);
