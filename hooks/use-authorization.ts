import { useAuth } from "./use-auth"
import { hasRole, hasAnyRole, hasAllRoles, type Role } from "@/lib/auth/roles"

/**
 * DRY: Simplified authorization utilities by removing redundant wrapper functions
 * Directly uses centralized role checking functions from lib/auth/roles
 * This does not enforce security; it gates UI/UX only.
 * Real authorization must be enforced by the backend and/or middleware.
 */
export function useAuthorization() {
  const { roles = [] } = useAuth()

  return {
    roles,
    // DRY: Direct function references instead of wrapper functions
    hasRole: (role: Role) => hasRole(roles, role),
    hasAnyRole: (required: Role[] | undefined) => hasAnyRole(roles, required || []),
    hasAllRoles: (required: Role[] | undefined) => hasAllRoles(roles, required || []),
  }
}
