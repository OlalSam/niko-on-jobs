"use client"

import { oauthConfig, endpoints } from "./oauth-config"
import { PKCEUtils } from "./pkce-utils"

/**
 * Client-side OAuth utilities
 * Handles browser-specific operations like PKCE state management and redirects
 */
export class OAuthClientClient {
  private static readonly CODE_VERIFIER_COOKIE = "oauth_code_verifier"
  private static readonly OAUTH_STATE_COOKIE = "oauth_state"

  /**
   * Initiate OAuth2 PKCE authorization flow
   * Stores PKCE parameters in secure cookies instead of sessionStorage
   */
  static async initiateLogin(): Promise<string> {
    const codeVerifier = PKCEUtils.generateCodeVerifier()
    const codeChallenge = await PKCEUtils.generateCodeChallenge(codeVerifier)
    const state = PKCEUtils.generateState()

    // Store PKCE parameters in secure cookies (accessible to server)
    this.setCookie(this.CODE_VERIFIER_COOKIE, codeVerifier, 10) // 10 minutes
    this.setCookie(this.OAUTH_STATE_COOKIE, state, 10)

    return PKCEUtils.buildAuthorizationUrl(
      endpoints.authorization,
      oauthConfig.clientId,
      oauthConfig.redirectUri,
      oauthConfig.scope,
      codeChallenge,
      state,
    )
  }

  /**
   * Set a cookie with specified name, value, and expiration in minutes
   */
  private static setCookie(name: string, value: string, maxAgeMinutes: number): void {
    const maxAge = maxAgeMinutes * 60
    document.cookie = `${name}=${value}; max-age=${maxAge}; path=/; samesite=lax`
  }

  /**
   * Get logout URL for client-side redirect
   */
  static getLogoutUrl(): string {
    const logoutUrl = new URL(endpoints.logout)
    logoutUrl.searchParams.set("client_id", oauthConfig.clientId)
    logoutUrl.searchParams.set("post_logout_redirect_uri", window.location.origin)
    return logoutUrl.toString()
  }
}
