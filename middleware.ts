import { type NextRequest, NextResponse } from "next/server"
import { TokenManager } from "./lib/auth/token-manager"
import { OAuthClientServer } from "./lib/auth/oauth-client-server"

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Skip middleware for public routes and API routes that don't need auth
  if (
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname === "/" ||
    pathname === "/login"
  ) {
    return NextResponse.next()
  }

  // Check if user is authenticated
  const tokens = await TokenManager.getTokens()

  if (!tokens) {
    // Redirect to login if no tokens
    return NextResponse.redirect(new URL("/login", request.url))
  }

  // In development, skip edge refresh for simplicity and speed
  const isExpired = await TokenManager.isTokenExpired()
  if (isExpired) {
    return NextResponse.redirect(new URL("/login", request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api/auth (auth endpoints)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    "/((?!api/auth|_next/static|_next/image|favicon.ico|public).*)",
  ],
}
