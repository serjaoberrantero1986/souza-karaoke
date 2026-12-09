import { create } from 'zustand';
import { persist } from 'zustand/middleware';
export type Notification = { id: string; message: string; detail: string; createdAt: number; read: boolean };
export const useUiStore = create<{ toast: string; notifications: Notification[]; notify: (message: string) => void; clearToast: () => void; notifyEvent: (message: string, detail?: string) => void; markRead: (id: string) => void; markAllRead: () => void; clearRead: () => void }>()(persist(set => ({
  toast: '', notifications: [], notify: toast => set({ toast }), clearToast: () => set({ toast: '' }),
  notifyEvent: (message, detail = '') => set(state => ({ toast: message, notifications: [{ id: crypto.randomUUID(), message, detail, createdAt: Date.now(), read: false }, ...state.notifications].slice(0, 100) })),
  markRead: id => set(state => ({ notifications: state.notifications.map(item => item.id === id ? { ...item, read: true } : item) })),
  markAllRead: () => set(state => ({ notifications: state.notifications.map(item => ({ ...item, read: true })) })),
  clearRead: () => set(state => ({ notifications: state.notifications.filter(item => !item.read) })),
}), { name: 'karaoke-notifications-v1', partialize: state => ({ notifications: state.notifications }) as typeof state }));
