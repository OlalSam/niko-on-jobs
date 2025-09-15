"use client"

import { useEffect, useState } from "react"
import { useAuthContext } from "@/lib/auth/auth-context"
import { UserService } from "@/lib/api/services/user-service"
import { ResourceService } from "@/lib/api/services/resource-service"
import { useApi } from "@/hooks/use-api"
import { StatsCards } from "@/components/dashboard/stats-cards"
import { ResourceTable } from "@/components/dashboard/resource-table"
import { UserProfile } from "@/components/dashboard/user-profile"
import { PageSkeleton } from "@/components/ui/loading-skeleton"
import { UserProfile as UserProfileType, Resource, PaginatedResponse } from "@/lib/api/types"

export default function DashboardPage() {
  const { isAuthenticated, isLoading } = useAuthContext()

  const userApi = useApi<UserProfileType>()
  const resourcesApi = useApi<PaginatedResponse<Resource>>()

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      window.location.href = "/login"
    }
  }, [isAuthenticated, isLoading])

  useEffect(() => {
    if (isAuthenticated) {
      userApi.execute(() => UserService.getCurrentUser())
      resourcesApi.execute(() => ResourceService.getResources({ page: 0, size: 10 }))
    }
  }, [isAuthenticated])

  if (isLoading || !isAuthenticated) {
    return <PageSkeleton />
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground">Welcome back, {userApi.data?.firstName || userApi.data?.username}</p>
      </div>

      <StatsCards />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ResourceTable
            resources={resourcesApi.data?.content || []}
            loading={resourcesApi.loading}
            error={resourcesApi.error}
          />
        </div>
        <div>
          <UserProfile user={userApi.data} loading={userApi.loading} error={userApi.error} />
        </div>
      </div>
    </div>
  )
}
