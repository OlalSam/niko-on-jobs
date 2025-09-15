"use client"

import { type ReactNode } from "react"
import { useAuthorization } from "@/hooks/use-authorization"
import { type Role } from "@/lib/auth/roles"

/**
 * Client-side UI guard for roles. This hides or replaces content but does not secure data.
 * Use server-side checks for real authorization.
 */
export function RequireRole({ roles, fallback, children }: { roles: Role[]; fallback?: ReactNode; children: ReactNode }) {
  const { hasAllRoles } = useAuthorization()
  const allowed = hasAllRoles(roles)
  if (!allowed) return <>{fallback ?? null}</>
  return <>{children}</>
}
