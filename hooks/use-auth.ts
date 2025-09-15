"use client"

import { useState, useEffect, useCallback } from "react"
import { TokenClient, type ClientTokenData } from "@/lib/auth/token-client"
import { OAuthClientClient } from "@/lib/auth/oauth-client-client"

export function useAuth() {
  const [authState, setAuthState] = useState<ClientTokenData>({
    isAuthenticated: false,
    isLoading: true,
    expiresAt: null,
    // Roles are provided by the server via /api/auth/status and kept in memory only
    roles: [],
  })

  const checkAuthStatus = useCallback(async () => {
    try {
      const status = await TokenClient.getTokenStatus()
      setAuthState(status)
    } catch (error) {
      console.error("Failed to check auth status:", error)
      setAuthState({
        isAuthenticated: false,
        isLoading: false,
        expiresAt: null,
      })
    }
  }, [])

  const login = useCallback(async () => {
    try {
      const authUrl = await OAuthClientClient.initiateLogin()
      window.location.href = authUrl
    } catch (error) {
      console.error("Login failed:", error)
    }
  }, [])

  const logout = useCallback(async () => {
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      })

      if (response.ok) {
        const { logoutUrl } = await response.json()
        window.location.href = logoutUrl
      }
    } catch (error) {
      console.error("Logout failed:", error)
    }
  }, [])

  const refreshTokens = useCallback(async () => {
    return await TokenClient.refreshTokens()
  }, [])

  useEffect(() => {
    checkAuthStatus()

    // Start token monitoring
    const stopMonitoring = TokenClient.startTokenMonitoring(() => {
      setAuthState({
        isAuthenticated: false,
        isLoading: false,
        expiresAt: null,
      })
    })

    return stopMonitoring
  }, [checkAuthStatus])

  return {
    ...authState,
    /** Begin authentication actions */
    login,
    logout,
    refreshTokens,
    checkAuthStatus,
    /** End authentication actions */
  }
}
