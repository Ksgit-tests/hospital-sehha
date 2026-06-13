// ============================================
// STORE NOTIFICATIONS EN TEMPS RÉEL
// Gère les notifications affichées dans le
// dropdown header et les badges SOS
// ============================================

import { create } from "zustand";

export interface Notification {
  id: string;
  title: string;
  description: string;
  type: "info" | "warning" | "error" | "success";
  timestamp: Date;
  read: boolean;
}

interface NotificationState {
  notifications: Notification[];
  addNotification: (n: Omit<Notification, "id" | "timestamp" | "read">) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clear: () => void;
}

let _counter = 0;

export const useNotificationStore = create<NotificationState>((set) => ({
  notifications: [
    {
      id: "notif-1",
      title: "Nouveau Score P1",
      description: "Jean Dupont — Douleurs thoraciques aiguës",
      type: "error",
      timestamp: new Date(),
      read: false,
    },
    {
      id: "notif-2",
      title: "Rappel Agenda",
      description: "Consultation Video avec Léa Durand à 14:30",
      type: "info",
      timestamp: new Date(),
      read: false,
    },
  ],

  addNotification: (n) =>
    set((state) => ({
      notifications: [
        {
          ...n,
          id: `notif-${++_counter}`,
          timestamp: new Date(),
          read: false,
        },
        ...state.notifications,
      ],
    })),

  markAsRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n,
      ),
    })),

  markAllAsRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    })),

  clear: () => set({ notifications: [] }),
}));
