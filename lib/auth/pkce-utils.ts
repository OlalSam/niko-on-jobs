export class PKCEUtils {
  /**
   * Generate a cryptographically secure code verifier
   */
  static generateCodeVerifier(): string {
    const array = new Uint8Array(32)
    crypto.getRandomValues(array)
    return btoa(String.fromCharCode(...array))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=/g, "")
  }

  /**
   * Generate code challenge from verifier using SHA256
   */
  static async generateCodeChallenge(verifier: string): Promise<string> {
    const encoder = new TextEncoder()
    const data = encoder.encode(verifier)
    const digest = await crypto.subtle.digest("SHA-256", data)
    const base64 = btoa(String.fromCharCode(...new Uint8Array(digest)))
    return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "")
  }

  /**
   * Generate a secure state parameter for CSRF protection
   */
  static generateState(): string {
    const array = new Uint8Array(16)
    crypto.getRandomValues(array)
    return btoa(String.fromCharCode(...array))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=/g, "")
  }

  /**
   * Build authorization URL with PKCE parameters
   */
  static buildAuthorizationUrl(
    authEndpoint: string,
    clientId: string,
    redirectUri: string,
    scope: string,
    codeChallenge: string,
    state: string,
  ): string {
    const params = new URLSearchParams({
      response_type: "code",
      client_id: clientId,
      redirect_uri: redirectUri,
      scope: scope,
      code_challenge: codeChallenge,
      code_challenge_method: "S256",
      state: state,
    })

    return `${authEndpoint}?${params.toString()}`
  }
}
