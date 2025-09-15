import { cookies } from "next/headers"
import { TokenManager } from "@/lib/auth/token-manager"
import { OAuthClientServer } from "@/lib/auth/oauth-client-server"
import { checkAuthentication, type Role } from "@/lib/auth/roles"

export interface ServerAuthInfo {
  isAuthenticated: boolean
  roles: Role[]
  expiresAt: number | null
}

/**
 * DRY: Refactored to use centralized authentication utilities
 * Eliminates duplicate token checking and role extraction logic
 */
export async function getServerAuthInfo(): Promise<ServerAuthInfo> {
  const authResult = await checkAuthentication()
  
  if (!authResult.isAuthenticated) {
    return { 
      isAuthenticated: false, 
      roles: [], 
      expiresAt: null 
    }
  }

  // For server-side, we can also get user info from OAuthClientServer
  // This provides additional user context beyond just roles
  const userInfo = await OAuthClientServer.getUserInfo()
  
  return { 
    isAuthenticated: true, 
    roles: authResult.roles, 
    expiresAt: authResult.expiresAt 
  }
}


