"use client"

import { cn } from "@/lib/utils"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Users, Database, Shield, Activity } from "lucide-react"

interface StatsCardsProps {
  loading?: boolean
  data?: {
    activeUsers: number
    resources: number
    securityScore: number
    systemHealth: number
  }
}

export function StatsCards({ loading = false, data }: StatsCardsProps) {
  const stats = [
    {
      title: "Active Users",
      value: data?.activeUsers?.toLocaleString() || "0",
      change: "+12%",
      icon: Users,
      color: "text-blue-600",
    },
    {
      title: "Resources",
      value: data?.resources?.toLocaleString() || "0",
      change: "+8%",
      icon: Database,
      color: "text-green-600",
    },
    {
      title: "Security Score",
      value: data?.securityScore ? `${data.securityScore}%` : "0%",
      change: "+0.1%",
      icon: Shield,
      color: "text-accent",
    },
    {
      title: "System Health",
      value: data?.systemHealth ? `${data.systemHealth}%` : "0%",
      change: "0%",
      icon: Activity,
      color: "text-emerald-600",
    },
  ]

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-4" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-16 mb-2" />
              <Skeleton className="h-3 w-24" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat) => {
        const Icon = stat.icon
        return (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
              <Icon className={cn("h-4 w-4", stat.color)} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{stat.value}</div>
              <p className="text-xs text-muted-foreground">
                <span className="text-green-600">{stat.change}</span> from last month
              </p>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
