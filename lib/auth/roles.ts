/**
 * Centralized role constants and utilities
 * Single source of truth for all role names in the application
 */

export const ROLES = {
  // Common administrative roles
  ADMIN: "admin",
  SUPER_ADMIN: "super_admin",
  
  // Management roles
  MANAGER: "manager",
  TEAM_LEAD: "team_lead",
  
  // User roles
  USER: "user",
  VIEWER: "viewer",
  EDITOR: "editor",
  
  // Special roles
  GUEST: "guest",
  MODERATOR: "moderator",
} as const

export type Role = typeof ROLES[keyof typeof ROLES]

/**
 * Extract roles from Keycloak-style JWT claims
 * Handles both realm roles and client roles
 */
export function extractRolesFromClaims(claims: Record<string, any> | null): Role[] {
  if (!claims) return []

  const realmRoles: string[] = claims?.realm_access?.roles ?? []
  const resourceAccess = claims?.resource_access ?? {}
  const clientRolesSets: string[][] = Object.values(resourceAccess)
    .map((entry: any) => (Array.isArray(entry?.roles) ? entry.roles : []))
  const clientRoles = clientRolesSets.flat()

  const all = [...realmRoles, ...clientRoles]
  // Deduplicate while preserving order
  const uniqueRoles = Array.from(new Set(all))
  
  // Filter to only known roles for type safety
  return uniqueRoles.filter((role): role is Role => 
    Object.values(ROLES).includes(role as Role)
  )
}

/**
 * Check if a user has any of the required roles
 */
export function hasAnyRole(userRoles: Role[], requiredRoles: Role[]): boolean {
  if (!requiredRoles.length) return true
  return requiredRoles.some(role => userRoles.includes(role))
}

/**
 * Check if a user has all of the required roles
 */
export function hasAllRoles(userRoles: Role[], requiredRoles: Role[]): boolean {
  if (!requiredRoles.length) return true
  return requiredRoles.every(role => userRoles.includes(role))
}

/**
 * Check if a user has a specific role
 */
export function hasRole(userRoles: Role[], role: Role): boolean {
  return userRoles.includes(role)
}

// ============================================================================
// DRY UTILITIES - Centralized authentication and JWT handling
// ============================================================================

import { TokenManager } from "@/lib/auth/token-manager"

/**
 * Decode a JWT without verifying signature to extract claims.
 * DRY: Single source of truth for JWT decoding across the application
 */
export function decodeJwtPayload(token: string): Record<string, any> | null {
  try {
    const parts = token.split(".")
    if (parts.length < 2) return null
    const payload = parts[1]
    // Base64URL decode
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/")
    const json = Buffer.from(base64, "base64").toString("utf8")
    return JSON.parse(json)
  } catch {
    return null
  }
}

export interface AuthCheckResult {
  isAuthenticated: boolean
  roles: Role[]
  expiresAt: number | null
  tokens: any | null
}

/**
 * Centralized authentication check logic
 * DRY: Single source of truth for auth validation across server-side code
 */
export async function checkAuthentication(): Promise<AuthCheckResult> {
  const tokens = await TokenManager.getTokens()
  
  if (!tokens) {
    return { isAuthenticated: false, roles: [], expiresAt: null, tokens: null }
  }

  const isExpired = await TokenManager.isTokenExpired()
  if (isExpired) {
    return { isAuthenticated: false, roles: [], expiresAt: null, tokens: null }
  }

  const claims = decodeJwtPayload(tokens.accessToken)
  const roles = extractRolesFromClaims(claims)

  return { 
    isAuthenticated: true, 
    roles, 
    expiresAt: tokens.expiresAt, 
    tokens 
  }
}

/**
 * Standard auth error response
 * DRY: Consistent error format across all auth endpoints
 */
export function createAuthErrorResponse(message: string = "Authentication failed", status: number = 401) {
  return {
    isAuthenticated: false,
    expiresAt: null,
    roles: [],
    error: message,
    status
  }
}
