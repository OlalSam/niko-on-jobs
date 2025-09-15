import { NextResponse } from "next/server"
import { checkAuthentication, createAuthErrorResponse } from "@/lib/auth/roles"

/**
 * DRY: Refactored to use centralized authentication utilities
 * Eliminates duplicate JWT decoding and auth checking logic
 */
export async function GET() {
  try {
    const authResult = await checkAuthentication()

    return NextResponse.json({
      isAuthenticated: authResult.isAuthenticated,
      expiresAt: authResult.expiresAt,
      roles: authResult.roles,
    })
  } catch (error) {
    console.error("Error checking auth status:", error)
    const errorResponse = createAuthErrorResponse("Internal server error", 500)
    return NextResponse.json(errorResponse, { status: 500 })
  }
}
