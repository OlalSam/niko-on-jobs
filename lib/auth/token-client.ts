"use client"

import { type Role } from "@/lib/auth/roles"

export interface ClientTokenData {
  isAuthenticated: boolean
  isLoading: boolean
  expiresAt: number | null
  /**
   * Roles parsed on the server from the access token. This is read-only client state.
   */
  roles?: Role[]
}

/**
 * Client-side token management utilities
 * Handles token state without exposing actual token values
 */
export class TokenClient {
  private static readonly TOKEN_STATUS_KEY = "token_status"
  private static readonly CHECK_INTERVAL = 60000 // Check every minute

  /**
   * Get token status from server
   */
  static async getTokenStatus(): Promise<ClientTokenData> {
    try {
      const response = await fetch("/api/auth/status", {
        credentials: "include",
      })

      if (!response.ok) {
        return { isAuthenticated: false, isLoading: false, expiresAt: null, roles: [] }
      }

      const data = await response.json()
      return {
        isAuthenticated: data.isAuthenticated,
        isLoading: false,
        expiresAt: data.expiresAt,
        roles: Array.isArray(data.roles) ? data.roles : [],
      }
    } catch (error) {
      console.error("Failed to get token status:", error)
      return { isAuthenticated: false, isLoading: false, expiresAt: null, roles: [] }
    }
  }

  /**
   * Refresh tokens via server endpoint
   */
  static async refreshTokens(): Promise<boolean> {
    try {
      const response = await fetch("/api/auth/refresh", {
        method: "POST",
        credentials: "include",
      })

      return response.ok
    } catch (error) {
      console.error("Failed to refresh tokens:", error)
      return false
    }
  }

  /**
   * Check if token needs refresh (within 5 minutes of expiry)
   */
  static shouldRefreshToken(expiresAt: number | null): boolean {
    if (!expiresAt) return false
    const fiveMinutes = 5 * 60 * 1000
    return Date.now() >= expiresAt - fiveMinutes
  }

  /**
   * Start automatic token refresh monitoring
   */
  static startTokenMonitoring(onTokenExpired: () => void): () => void {
    const interval = setInterval(async () => {
      const status = await this.getTokenStatus()

      if (!status.isAuthenticated) {
        onTokenExpired()
        return
      }

      if (this.shouldRefreshToken(status.expiresAt)) {
        const refreshed = await this.refreshTokens()
        if (!refreshed) {
          onTokenExpired()
        }
      }
    }, this.CHECK_INTERVAL)

    return () => clearInterval(interval)
  }
}
