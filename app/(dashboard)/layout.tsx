import { ReactNode } from "react"
import { DashboardLayout } from "@/components/dashboard/dashboard-layout"

interface DashboardLayoutProps {
  children: ReactNode
}

/**
 * Dashboard-specific layout that wraps all dashboard pages
 * Provides consistent sidebar, header, and navigation
 * Inherited by all pages under /dashboard/*
 */
export default function Layout({ children }: DashboardLayoutProps) {
  return <DashboardLayout>{children}</DashboardLayout>
}
