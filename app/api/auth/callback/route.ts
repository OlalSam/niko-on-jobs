import { type NextRequest, NextResponse } from "next/server"
import { OAuthClientServer } from "@/lib/auth/oauth-client-server"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get("code")
  const state = searchParams.get("state")
  const error = searchParams.get("error")

  // Handle OAuth errors
  if (error) {
    console.error("OAuth error:", error)
    return NextResponse.redirect(new URL("/login?error=oauth_error", request.url))
  }

  // Validate required parameters
  if (!code || !state) {
    return NextResponse.redirect(new URL("/login?error=missing_params", request.url))
  }

  try {
    // Exchange code for tokens
    await OAuthClientServer.exchangeCodeForTokens(code, state)

    // Redirect to dashboard or intended destination
    const redirectTo = searchParams.get("redirect_to") || "/dashboard"
    return NextResponse.redirect(new URL(redirectTo, request.url))
  } catch (error) {
    console.error("Token exchange failed:", error)
    return NextResponse.redirect(new URL("/login?error=token_exchange_failed", request.url))
  }
}
