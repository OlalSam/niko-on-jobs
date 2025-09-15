// Common API types and interfaces

export interface PaginatedResponse<T> {
  content: T[]
  totalElements: number
  totalPages: number
  size: number
  number: number
  first: boolean
  last: boolean
  empty: boolean
}

export interface PageRequest {
  page?: number
  size?: number
  sort?: string[]
}

export interface ApiErrorResponse {
  timestamp: string
  status: number
  error: string
  message: string
  path: string
}

import { type Role } from "@/lib/auth/roles"

// User-related types
export interface User {
  id: string
  username: string
  email: string
  firstName?: string
  lastName?: string
  roles: Role[]
  enabled: boolean
  createdAt: string
  updatedAt: string
}

export interface UserProfile {
  id: string
  username: string
  email: string
  firstName?: string
  lastName?: string
  avatar?: string
  preferences: Record<string, any>
}

// Example business entity types (customize based on your Spring Boot backend)
export interface Resource {
  id: string
  name: string
  description?: string
  type: string
  status: "ACTIVE" | "INACTIVE" | "PENDING"
  createdAt: string
  updatedAt: string
  createdBy: string
}

export interface CreateResourceRequest {
  name: string
  description?: string
  type: string
}

export interface UpdateResourceRequest {
  name?: string
  description?: string
  status?: "ACTIVE" | "INACTIVE" | "PENDING"
}

// life-admin specific types for personal finance, projects, goals, and tasks
export interface FinanceTransaction {
  id: string
  amount: number
  description: string
  category: string
  type: "INCOME" | "EXPENSE"
  date: string
  account?: string
  tags?: string[]
  createdAt: string
  updatedAt: string
}

export interface Project {
  id: string
  name: string
  description?: string
  status: "PLANNING" | "IN_PROGRESS" | "COMPLETED" | "ON_HOLD"
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT"
  startDate?: string
  endDate?: string
  progress: number
  budget?: number
  tags?: string[]
  createdAt: string
  updatedAt: string
}

export interface Goal {
  id: string
  title: string
  description?: string
  category: "FINANCIAL" | "PERSONAL" | "BUSINESS" | "HEALTH" | "OTHER"
  targetValue?: number
  currentValue?: number
  unit?: string
  deadline?: string
  status: "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED" | "PAUSED"
  projectId?: string
  createdAt: string
  updatedAt: string
}

export interface Task {
  id: string
  title: string
  description?: string
  status: "TODO" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED"
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT"
  dueDate?: string
  projectId?: string
  goalId?: string
  tags?: string[]
  estimatedHours?: number
  actualHours?: number
  createdAt: string
  updatedAt: string
}

export interface CreateFinanceTransactionRequest {
  amount: number
  description: string
  category: string
  type: "INCOME" | "EXPENSE"
  date: string
  account?: string
  tags?: string[]
}

export interface CreateProjectRequest {
  name: string
  description?: string
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT"
  startDate?: string
  endDate?: string
  budget?: number
  tags?: string[]
}

export interface CreateGoalRequest {
  title: string
  description?: string
  category: "FINANCIAL" | "PERSONAL" | "BUSINESS" | "HEALTH" | "OTHER"
  targetValue?: number
  unit?: string
  deadline?: string
  projectId?: string
}

export interface CreateTaskRequest {
  title: string
  description?: string
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT"
  dueDate?: string
  projectId?: string
  goalId?: string
  tags?: string[]
  estimatedHours?: number
}

export interface DashboardStats {
  totalProjects: number
  activeProjects: number
  completedTasks: number
  pendingTasks: number
  monthlyIncome: number
  monthlyExpenses: number
  completedGoals: number
  activeGoals: number
}

export interface ErrorWithRecovery {
  message: string
  code: string
  recoveryActions: RecoveryAction[]
}

export interface RecoveryAction {
  label: string
  action: () => void
  type: "primary" | "secondary"
}
