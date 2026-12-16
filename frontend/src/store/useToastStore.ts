import { create } from 'zustand'

export type ToastVariant = 'success' | 'error' | 'info'

export interface ToastItem {
  id: number
  variant: ToastVariant
  title: string
  description?: string
}

interface ToastStore {
  toasts: ToastItem[]
  push: (variant: ToastVariant, title: string, description?: string) => number
  dismiss: (id: number) => void
}

const TOAST_DURATION: Record<ToastVariant, number> = {
  success: 4500,
  info: 4500,
  error: 6500,
}

const MAX_VISIBLE_TOASTS = 4

let nextToastId = 0

export const useToastStore = create<ToastStore>((set, get) => ({
  toasts: [],
  push: (variant, title, description) => {
    const id = ++nextToastId
    set((state) => ({
      // Keep the newest toasts if the stack grows too tall.
      toasts: [...state.toasts.slice(-(MAX_VISIBLE_TOASTS - 1)), { id, variant, title, description }],
    }))
    if (typeof window !== 'undefined') {
      window.setTimeout(() => get().dismiss(id), TOAST_DURATION[variant])
    }
    return id
  },
  dismiss: (id) => set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),
}))

/** Imperative toast helpers usable from anywhere (components, handlers, etc.). */
export const toast = {
  success: (title: string, description?: string) =>
    useToastStore.getState().push('success', title, description),
  error: (title: string, description?: string) =>
    useToastStore.getState().push('error', title, description),
  info: (title: string, description?: string) =>
    useToastStore.getState().push('info', title, description),
}
