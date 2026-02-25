"use client"

import type React from "react"
import { createContext, useContext, useState, useCallback } from "react"

export interface AgentNotification {
  id: string
  title: string
  message: string
  type: "irrigation" | "fertilizer" | "pest" | "weather" | "general"
  timestamp: Date
  actionRequired: boolean
  actionText?: string
  onAction?: () => void
  onDismiss?: () => void
}

export interface ActionHistoryItem {
  id: string
  notificationId: string
  title: string
  message: string
  type: "irrigation" | "fertilizer" | "pest" | "weather" | "general"
  action: "approved" | "dismissed"
  timestamp: Date
}

interface NotificationContextType {
  notifications: AgentNotification[]
  actionHistory: ActionHistoryItem[]
  addNotification: (notification: Omit<AgentNotification, "id" | "timestamp">) => void
  removeNotification: (id: string) => void
  clearAllNotifications: () => void
  addToActionHistory: (
    notificationId: string,
    notification: AgentNotification,
    action: "approved" | "dismissed",
  ) => void
  clearActionHistory: () => void
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined)

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const [notifications, setNotifications] = useState<AgentNotification[]>([])
  const [actionHistory, setActionHistory] = useState<ActionHistoryItem[]>([])

  const addNotification = useCallback((notification: Omit<AgentNotification, "id" | "timestamp">) => {
    const newNotification: AgentNotification = {
      ...notification,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date(),
    }
    setNotifications((prev) => [newNotification, ...prev])
  }, [])

  const removeNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id))
  }, [])

  const clearAllNotifications = useCallback(() => {
    setNotifications([])
  }, [])

  const addToActionHistory = useCallback(
    (notificationId: string, notification: AgentNotification, action: "approved" | "dismissed") => {
      const historyItem: ActionHistoryItem = {
        id: Math.random().toString(36).substr(2, 9),
        notificationId,
        title: notification.title,
        message: notification.message,
        type: notification.type,
        action,
        timestamp: new Date(),
      }
      setActionHistory((prev) => [historyItem, ...prev.slice(0, 49)]) // Keep last 50 items
    },
    [],
  )

  const clearActionHistory = useCallback(() => {
    setActionHistory([])
  }, [])

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        actionHistory,
        addNotification,
        removeNotification,
        clearAllNotifications,
        addToActionHistory,
        clearActionHistory,
      }}
    >
      {children}
    </NotificationContext.Provider>
  )
}

export function useNotifications() {
  const context = useContext(NotificationContext)
  if (context === undefined) {
    throw new Error("useNotifications must be used within a NotificationProvider")
  }
  return context
}
