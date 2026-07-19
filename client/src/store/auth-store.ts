"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User, UserRole } from "@/types";
import { api, setToken, clearToken } from "@/lib/api";

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string, role?: UserRole) => Promise<void>;
  register: (name: string, email: string, password: string, role?: UserRole) => Promise<void>;
  verifyOtp: (email: string, code: string) => Promise<void>;
  logout: () => void;
  setRole: (role: UserRole) => void;
  refreshUser: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      login: async (email, password, role = "customer") => {
        const { data } = await api.post("/auth/login", { email, password, role });
        const user = data.user as User;
        setToken(data.accessToken);
        set({ user, token: data.accessToken, isAuthenticated: true });
      },

      register: async (name, email, password, role = "customer") => {
        const { data } = await api.post("/auth/register", {
          name, email, password, passwordConfirmation: password, role, acceptTerms: true,
        });
      },

      verifyOtp: async (email, code) => {
        const { data } = await api.post("/auth/verify-otp", { email, code });
        const user = data.user as User;
        set({ user, token: data.accessToken, isAuthenticated: true });
      },

      logout: () => {
        clearToken();
        set({ user: null, token: null, isAuthenticated: false });
      },

      setRole: (role) => {
        const u = get().user;
        if (u) set({ user: { ...u, role } });
      },

      refreshUser: async () => {
        try {
          const { data } = await api.get("/profile");
          const u = get().user;
          if (u) set({ user: { ...u, ...data.data } });
        } catch {
          // ignore
        }
      },
    }),
    { name: "chefconnect-auth" }
  )
);
