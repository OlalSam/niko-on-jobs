"use client"

import { type ReactNode } from "react"
import { RequireRole } from "./require-role"
import { ROLES } from "@/lib/auth/roles"

/**
 * Convenience component for admin-only content
 */
export function AdminOnly({ children, fallback }: { children: ReactNode; fallback?: ReactNode }) {
  return (
    <RequireRole roles={[ROLES.ADMIN]} fallback={fallback}>
      {children}
    </RequireRole>
  )
}

/**
 * Convenience component for manager-or-above content
 */
export function ManagerOrAbove({ children, fallback }: { children: ReactNode; fallback?: ReactNode }) {
  return (
    <RequireRole roles={[ROLES.MANAGER, ROLES.ADMIN]} fallback={fallback}>
      {children}
    </RequireRole>
  )
}
