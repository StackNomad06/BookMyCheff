"use client";

import { create } from "zustand";
import { EventType } from "@/types";

export interface BookingDraft {
  chefId?: string;
  packageId?: string;
  eventType?: EventType;
  date?: string;
  time?: string;
  guests: number;
  address: {
    street: string;
    city: string;
    state: string;
    zip: string;
  };
  specialRequirements: string;
}

interface BookingState {
  step: number;
  draft: BookingDraft;
  setStep: (step: number) => void;
  next: () => void;
  prev: () => void;
  update: (patch: Partial<BookingDraft>) => void;
  updateAddress: (patch: Partial<BookingDraft["address"]>) => void;
  reset: () => void;
}

const initialDraft: BookingDraft = {
  guests: 4,
  address: { street: "", city: "", state: "", zip: "" },
  specialRequirements: "",
};

export const useBookingStore = create<BookingState>((set) => ({
  step: 1,
  draft: initialDraft,
  setStep: (step) => set({ step }),
  next: () => set((s) => ({ step: Math.min(s.step + 1, 7) })),
  prev: () => set((s) => ({ step: Math.max(s.step - 1, 1) })),
  update: (patch) => set((s) => ({ draft: { ...s.draft, ...patch } })),
  updateAddress: (patch) =>
    set((s) => ({ draft: { ...s.draft, address: { ...s.draft.address, ...patch } } })),
  reset: () => set({ step: 1, draft: initialDraft }),
}));
