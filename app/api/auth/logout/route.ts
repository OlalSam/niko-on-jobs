import { NextResponse } from "next/server"
import { OAuthClientServer } from "@/lib/auth/oauth-client-server"

export async function POST() {
  try {
    const logoutUrl = await OAuthClientServer.logout()

    return NextResponse.json({ logoutUrl })
  } catch (error) {
    console.error("Logout error:", error)
    return NextResponse.json({ error: "Failed to logout" }, { status: 500 })
  }
}
