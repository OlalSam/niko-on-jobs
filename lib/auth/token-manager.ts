import { cookies } from "next/headers"

export interface TokenData {
  accessToken: string
  refreshToken: string
  idToken?: string
  expiresAt: number
}

export class TokenManager {
  private static readonly ACCESS_TOKEN_KEY = "access_token"
  private static readonly REFRESH_TOKEN_KEY = "refresh_token"
  private static readonly ID_TOKEN_KEY = "id_token"
  private static readonly EXPIRES_AT_KEY = "expires_at"

  /**
   * Store tokens in secure HTTP-only cookies
   */
  static async setTokens(tokenData: TokenData): Promise<void> {
    const cookieStore = await cookies()
    const maxAge = 60 * 60 * 24 * 7 // 7 days

    cookieStore.set(this.ACCESS_TOKEN_KEY, tokenData.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge,
      path: "/",
    })

    cookieStore.set(this.REFRESH_TOKEN_KEY, tokenData.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge,
      path: "/",
    })

    if (tokenData.idToken) {
      cookieStore.set(this.ID_TOKEN_KEY, tokenData.idToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge,
        path: "/",
      })
    }

    cookieStore.set(this.EXPIRES_AT_KEY, tokenData.expiresAt.toString(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge,
      path: "/",
    })
  }

  /**
   * Retrieve tokens from cookies
   */
  static async getTokens(): Promise<TokenData | null> {
    const cookieStore = await cookies()

    const accessToken = cookieStore.get(this.ACCESS_TOKEN_KEY)?.value
    const refreshToken = cookieStore.get(this.REFRESH_TOKEN_KEY)?.value
    const idToken = cookieStore.get(this.ID_TOKEN_KEY)?.value
    const expiresAt = cookieStore.get(this.EXPIRES_AT_KEY)?.value

    if (!accessToken || !refreshToken || !expiresAt) {
      return null
    }

    return {
      accessToken,
      refreshToken,
      idToken,
      expiresAt: Number.parseInt(expiresAt, 10),
    }
  }

  /**
   * Check if access token is expired
   */
  static async isTokenExpired(): Promise<boolean> {
    const tokens = await this.getTokens()
    if (!tokens) return true

    return Date.now() >= tokens.expiresAt
  }

  /**
   * Clear all tokens (logout)
   */
  static async clearTokens(): Promise<void> {
    try {
      const cookieStore = await cookies()
      
      // Only clear cookies if we're in a valid context
      cookieStore.delete(this.ACCESS_TOKEN_KEY)
      cookieStore.delete(this.REFRESH_TOKEN_KEY)
      cookieStore.delete(this.ID_TOKEN_KEY)
      cookieStore.delete(this.EXPIRES_AT_KEY)
    } catch (error) {
      // Silently fail during hot reload or invalid contexts
      console.warn("Could not clear tokens:", error instanceof Error ? error.message : "Unknown error")
    }
  }
}
