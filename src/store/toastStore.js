import { create } from 'zustand'

let nextId = 1

export const useToastStore = create((set, get) => ({
    toasts: [],
    show: (type, message, duration = 4000) => {
        const id = nextId++
        set((s) => ({ toasts: [...s.toasts, { id, type, message }] }))
        setTimeout(() => get().remove(id), duration)
    },
    remove: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}))

export const toast = {
    success: (m) => useToastStore.getState().show('success', m),
    error: (m) => useToastStore.getState().show('error', m, 6000),
    info: (m) => useToastStore.getState().show('info', m),
}