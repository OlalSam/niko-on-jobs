"use client"

import type React from "react"

import { createContext, useContext, useReducer, useEffect, type ReactNode } from "react"
import type { UserProfile, Resource } from "@/lib/api/types"

// State interfaces
export interface AppState {
  user: {
    profile: UserProfile | null
    loading: boolean
    error: string | null
  }
  resources: {
    items: Resource[]
    pagination: {
      page: number
      size: number
      totalElements: number
      totalPages: number
    }
    loading: boolean
    error: string | null
    lastFetch: number | null
  }
  ui: {
    sidebarOpen: boolean
    theme: "light" | "dark" | "system"
    notifications: Notification[]
  }
  cache: {
    [key: string]: {
      data: any
      timestamp: number
      ttl: number
    }
  }
}

export interface Notification {
  id: string
  type: "success" | "error" | "warning" | "info"
  title: string
  message: string
  timestamp: number
  read: boolean
}

// Action types
type AppAction =
  | { type: "SET_USER_PROFILE"; payload: UserProfile }
  | { type: "SET_USER_LOADING"; payload: boolean }
  | { type: "SET_USER_ERROR"; payload: string | null }
  | { type: "SET_RESOURCES"; payload: { items: Resource[]; pagination: any } }
  | { type: "ADD_RESOURCE"; payload: Resource }
  | { type: "UPDATE_RESOURCE"; payload: Resource }
  | { type: "DELETE_RESOURCE"; payload: string }
  | { type: "SET_RESOURCES_LOADING"; payload: boolean }
  | { type: "SET_RESOURCES_ERROR"; payload: string | null }
  | { type: "SET_SIDEBAR_OPEN"; payload: boolean }
  | { type: "SET_THEME"; payload: "light" | "dark" | "system" }
  | { type: "ADD_NOTIFICATION"; payload: Omit<Notification, "id" | "timestamp" | "read"> }
  | { type: "MARK_NOTIFICATION_READ"; payload: string }
  | { type: "REMOVE_NOTIFICATION"; payload: string }
  | { type: "SET_CACHE"; payload: { key: string; data: any; ttl?: number } }
  | { type: "CLEAR_CACHE"; payload?: string }
  | { type: "HYDRATE_STATE"; payload: Partial<AppState> }

// Initial state
const initialState: AppState = {
  user: {
    profile: null,
    loading: false,
    error: null,
  },
  resources: {
    items: [],
    pagination: {
      page: 0,
      size: 10,
      totalElements: 0,
      totalPages: 0,
    },
    loading: false,
    error: null,
    lastFetch: null,
  },
  ui: {
    sidebarOpen: false,
    theme: "system",
    notifications: [],
  },
  cache: {},
}

// Reducer
function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "SET_USER_PROFILE":
      return {
        ...state,
        user: { ...state.user, profile: action.payload, loading: false, error: null },
      }

    case "SET_USER_LOADING":
      return {
        ...state,
        user: { ...state.user, loading: action.payload },
      }

    case "SET_USER_ERROR":
      return {
        ...state,
        user: { ...state.user, error: action.payload, loading: false },
      }

    case "SET_RESOURCES":
      return {
        ...state,
        resources: {
          ...state.resources,
          items: action.payload.items,
          pagination: action.payload.pagination,
          loading: false,
          error: null,
          lastFetch: Date.now(),
        },
      }

    case "ADD_RESOURCE":
      return {
        ...state,
        resources: {
          ...state.resources,
          items: [action.payload, ...state.resources.items],
          pagination: {
            ...state.resources.pagination,
            totalElements: state.resources.pagination.totalElements + 1,
          },
        },
      }

    case "UPDATE_RESOURCE":
      return {
        ...state,
        resources: {
          ...state.resources,
          items: state.resources.items.map((item) => (item.id === action.payload.id ? action.payload : item)),
        },
      }

    case "DELETE_RESOURCE":
      return {
        ...state,
        resources: {
          ...state.resources,
          items: state.resources.items.filter((item) => item.id !== action.payload),
          pagination: {
            ...state.resources.pagination,
            totalElements: state.resources.pagination.totalElements - 1,
          },
        },
      }

    case "SET_RESOURCES_LOADING":
      return {
        ...state,
        resources: { ...state.resources, loading: action.payload },
      }

    case "SET_RESOURCES_ERROR":
      return {
        ...state,
        resources: { ...state.resources, error: action.payload, loading: false },
      }

    case "SET_SIDEBAR_OPEN":
      return {
        ...state,
        ui: { ...state.ui, sidebarOpen: action.payload },
      }

    case "SET_THEME":
      return {
        ...state,
        ui: { ...state.ui, theme: action.payload },
      }

    case "ADD_NOTIFICATION":
      const notification: Notification = {
        ...action.payload,
        id: Math.random().toString(36).substr(2, 9),
        timestamp: Date.now(),
        read: false,
      }
      return {
        ...state,
        ui: {
          ...state.ui,
          notifications: [notification, ...state.ui.notifications].slice(0, 50), // Keep max 50 notifications
        },
      }

    case "MARK_NOTIFICATION_READ":
      return {
        ...state,
        ui: {
          ...state.ui,
          notifications: state.ui.notifications.map((n) => (n.id === action.payload ? { ...n, read: true } : n)),
        },
      }

    case "REMOVE_NOTIFICATION":
      return {
        ...state,
        ui: {
          ...state.ui,
          notifications: state.ui.notifications.filter((n) => n.id !== action.payload),
        },
      }

    case "SET_CACHE":
      return {
        ...state,
        cache: {
          ...state.cache,
          [action.payload.key]: {
            data: action.payload.data,
            timestamp: Date.now(),
            ttl: action.payload.ttl || 300000, // 5 minutes default
          },
        },
      }

    case "CLEAR_CACHE":
      if (action.payload) {
        const { [action.payload]: removed, ...rest } = state.cache
        return { ...state, cache: rest }
      }
      return { ...state, cache: {} }

    case "HYDRATE_STATE":
      return { ...state, ...action.payload }

    default:
      return state
  }
}

// Context
const AppStoreContext = createContext<{
  state: AppState
  dispatch: React.Dispatch<AppAction>
} | null>(null)

// Provider
export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState)

  // Persist state to localStorage
  useEffect(() => {
    const persistableState = {
      ui: {
        theme: state.ui.theme,
        sidebarOpen: state.ui.sidebarOpen,
      },
    }
    localStorage.setItem("app-state", JSON.stringify(persistableState))
  }, [state.ui.theme, state.ui.sidebarOpen])

  // Hydrate state from localStorage on mount
  useEffect(() => {
    try {
      const savedState = localStorage.getItem("app-state")
      if (savedState) {
        const parsedState = JSON.parse(savedState)
        dispatch({ type: "HYDRATE_STATE", payload: parsedState })
      }
    } catch (error) {
      console.error("Failed to hydrate state:", error)
    }
  }, [])

  // Clean up expired cache entries
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now()
      Object.entries(state.cache).forEach(([key, entry]) => {
        if (now - entry.timestamp > entry.ttl) {
          dispatch({ type: "CLEAR_CACHE", payload: key })
        }
      })
    }, 60000) // Check every minute

    return () => clearInterval(interval)
  }, [state.cache])

  return <AppStoreContext.Provider value={{ state, dispatch }}>{children}</AppStoreContext.Provider>
}

// Hook to use the store
export function useAppStore() {
  const context = useContext(AppStoreContext)
  if (!context) {
    throw new Error("useAppStore must be used within AppStoreProvider")
  }
  return context
}
