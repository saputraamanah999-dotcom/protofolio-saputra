"use client";

import { create } from "zustand";

export interface ToastItem {
  id: number;
  title: string;
  message?: string;
  tone?: "info" | "success" | "error";
  duration?: number;
  action?: { label: string; onClick: () => void };
}

interface ToastState {
  toasts: ToastItem[];
  push: (t: Omit<ToastItem, "id">) => number;
  dismiss: (id: number) => void;
}

let seq = 1;

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  push: (t) => {
    const id = seq++;
    set((s) => ({ toasts: [...s.toasts.slice(-2), { ...t, id }] }));
    return id;
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

/** Imperative helper usable outside React components. */
export const toast = {
  push: (t: Omit<ToastItem, "id">) => useToastStore.getState().push(t),
  success: (title: string, message?: string) =>
    useToastStore.getState().push({ title, message, tone: "success" }),
  error: (title: string, message?: string) =>
    useToastStore.getState().push({ title, message, tone: "error" }),
  info: (title: string, message?: string) =>
    useToastStore.getState().push({ title, message, tone: "info" }),
};
