import { cookies } from "next/headers"
import { oauthConfig, endpoints } from "./oauth-config"
import { TokenManager, type TokenData } from "./token-manager"

export interface TokenResponse {
  access_token: string
  refresh_token: string
  id_token?: string
  expires_in: number
  token_type: string
}

export interface UserInfo {
  sub: string
  email?: string
  name?: string
  preferred_username?: string
  given_name?: string
  family_name?: string
}

/**
 * Server-side OAuth utilities
 * Handles token exchange, refresh, and user info using server-only APIs
 */
export class OAuthClientServer {
  private static readonly CODE_VERIFIER_COOKIE = "oauth_code_verifier"
  private static readonly OAUTH_STATE_COOKIE = "oauth_state"

  /**
   * Exchange authorization code for tokens using PKCE parameters from cookies
   */
  static async exchangeCodeForTokens(code: string, state: string): Promise<TokenData> {
    const cookieStore = await cookies()
    
    // Get PKCE parameters from cookies
    const storedState = cookieStore.get(this.OAUTH_STATE_COOKIE)?.value
    const codeVerifier = cookieStore.get(this.CODE_VERIFIER_COOKIE)?.value

    // Verify state parameter
    if (state !== storedState) {
      throw new Error("Invalid state parameter - possible CSRF attack")
    }

    if (!codeVerifier) {
      throw new Error("Code verifier not found")
    }

    // Exchange code for tokens
    const tokenResponse = await fetch(endpoints.token, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        client_id: oauthConfig.clientId,
        code,
        redirect_uri: oauthConfig.redirectUri,
        code_verifier: codeVerifier,
      }),
    })

    if (!tokenResponse.ok) {
      const error = await tokenResponse.text()
      throw new Error(`Token exchange failed: ${error}`)
    }

    const tokens: TokenResponse = await tokenResponse.json()

    // Clean up PKCE cookies
    cookieStore.delete(this.CODE_VERIFIER_COOKIE)
    cookieStore.delete(this.OAUTH_STATE_COOKIE)

    const tokenData: TokenData = {
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      idToken: tokens.id_token,
      expiresAt: Date.now() + tokens.expires_in * 1000,
    }

    await TokenManager.setTokens(tokenData)
    return tokenData
  }

  /**
   * Refresh access token using refresh token
   */
  static async refreshToken(): Promise<TokenData | null> {
    const currentTokens = await TokenManager.getTokens()
    if (!currentTokens?.refreshToken) {
      return null
    }

    try {
      const response = await fetch(endpoints.token, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          grant_type: "refresh_token",
          client_id: oauthConfig.clientId,
          refresh_token: currentTokens.refreshToken,
        }),
      })

      if (!response.ok) {
        await TokenManager.clearTokens()
        return null
      }

      const tokens: TokenResponse = await response.json()

      const tokenData: TokenData = {
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token || currentTokens.refreshToken,
        idToken: tokens.id_token,
        expiresAt: Date.now() + tokens.expires_in * 1000,
      }

      await TokenManager.setTokens(tokenData)
      return tokenData
    } catch (error) {
      console.error("Token refresh failed:", error)
      await TokenManager.clearTokens()
      return null
    }
  }

  /**
   * Get user information from Keycloak
   */
  static async getUserInfo(): Promise<UserInfo | null> {
    const tokens = await TokenManager.getTokens()
    if (!tokens) return null

    try {
      const response = await fetch(endpoints.userInfo, {
        headers: {
          Authorization: `Bearer ${tokens.accessToken}`,
        },
      })

      if (!response.ok) {
        return null
      }

      return await response.json()
    } catch (error) {
      console.error("Failed to fetch user info:", error)
      return null
    }
  }

  /**
   * Logout user and clear tokens
   */
  static async logout(): Promise<string> {
    const tokens = await TokenManager.getTokens()
    await TokenManager.clearTokens()

    const logoutUrl = new URL(endpoints.logout)
    logoutUrl.searchParams.set("client_id", oauthConfig.clientId)
    logoutUrl.searchParams.set("post_logout_redirect_uri", oauthConfig.redirectUri.split("/auth/callback")[0] || "http://localhost:3000")

    if (tokens?.idToken) {
      logoutUrl.searchParams.set("id_token_hint", tokens.idToken)
    }

    return logoutUrl.toString()
  }
}
