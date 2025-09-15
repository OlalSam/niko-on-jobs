"use client"

import { useCallback } from "react"
import { useAppStore } from "@/lib/store/app-store"
import type { Notification } from "@/lib/store/app-store"

export function useNotifications() {
  const { state, dispatch } = useAppStore()

  const addNotification = useCallback(
    (notification: Omit<Notification, "id" | "timestamp" | "read">) => {
      dispatch({ type: "ADD_NOTIFICATION", payload: notification })
    },
    [dispatch],
  )

  const markAsRead = useCallback(
    (id: string) => {
      dispatch({ type: "MARK_NOTIFICATION_READ", payload: id })
    },
    [dispatch],
  )

  const removeNotification = useCallback(
    (id: string) => {
      dispatch({ type: "REMOVE_NOTIFICATION", payload: id })
    },
    [dispatch],
  )

  const clearAllNotifications = useCallback(() => {
    const notifications = state.ui?.notifications || []
    notifications.forEach((notification) => {
      dispatch({ type: "REMOVE_NOTIFICATION", payload: notification.id })
    })
  }, [state.ui?.notifications, dispatch])

  // Safely handle undefined notifications array
  const notifications = state.ui?.notifications || []
  const unreadCount = notifications.filter((n) => !n.read).length

  return {
    notifications,
    unreadCount,
    addNotification,
    markAsRead,
    removeNotification,
    clearAllNotifications,
  }
}
