"use client"

import { ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { LayoutDashboard, CheckSquare, User, Settings } from "lucide-react"

interface BottomNavigationProps {
  children: ReactNode
}

const navigation = [
  { 
    id: "dashboard", 
    name: "Dashboard", 
    icon: LayoutDashboard, 
    href: "/dashboard" 
  },
  { 
    id: "tasks", 
    name: "Tasks", 
    icon: CheckSquare, 
    href: "/dashboard/tasks" 
  },
  { 
    id: "profile", 
    name: "Profile", 
    icon: User, 
    href: "/dashboard/profile" 
  },
  { 
    id: "settings", 
    name: "Settings", 
    icon: Settings, 
    href: "/dashboard/settings" 
  },
]

export function BottomNavigation({ children }: BottomNavigationProps) {
  const pathname = usePathname()

  return (
    <div className="min-h-screen pb-20 lg:pb-0">
      {children}
      
      {/* Bottom Navigation - Mobile Only */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border lg:hidden">
        <nav className="flex items-center justify-around px-2 py-2">
          {navigation.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href
            
            return (
              <Link
                key={item.id}
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-colors",
                  isActive
                    ? "text-accent bg-accent/10"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                )}
              >
                <Icon className="h-5 w-5" />
                <span className="text-xs font-medium">{item.name}</span>
              </Link>
            )
          })}
        </nav>
      </div>
    </div>
  )
}
