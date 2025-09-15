import { NextResponse } from "next/server"
import { OAuthClientServer } from "@/lib/auth/oauth-client-server"

export async function POST() {
  try {
    const refreshedTokens = await OAuthClientServer.refreshToken()

    if (!refreshedTokens) {
      return NextResponse.json({ error: "Failed to refresh token" }, { status: 401 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error refreshing token:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
