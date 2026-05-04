"use client";

import { create } from "zustand";
import { api } from "@/lib/apiClient";

export const useAuthStore = create((set) => ({
  user: null,
  loading: true,
  setUser: (user) => set({ user }),
  fetchMe: async () => {
    try {
      const data = await api.me();
      set({ user: data.user, loading: false });
    } catch {
      set({ user: null, loading: false });
    }
  },
  logout: async () => {
    await api.logout();
    set({ user: null });
  },
}));
