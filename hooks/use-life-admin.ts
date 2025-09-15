"use client"

import { useCallback } from "react"
import { useAppStore } from "@/lib/store/app-store"
import { LifeAdminService } from "@/lib/api/services/life-admin-service"
import { ApiClientError } from "@/lib/api/api-client"
import type {
  CreateFinanceTransactionRequest,
  CreateProjectRequest,
  PageRequest,
  ErrorWithRecovery,
  RecoveryAction,
} from "@/lib/api/types"

export function useLifeAdmin() {
  const { state, dispatch } = useAppStore()

  // Enhanced error handling with recovery actions
  const handleError = useCallback(
    (error: unknown, context: string): ErrorWithRecovery => {
      let message = "An unexpected error occurred"
      let code = "UNKNOWN_ERROR"
      const recoveryActions: RecoveryAction[] = []

      if (error instanceof ApiClientError) {
        message = error.message
        code = error.code || `HTTP_${error.status}`

        // Add specific recovery actions based on error type
        if (error.status === 401) {
          recoveryActions.push({
            label: "Login Again",
            action: () => (window.location.href = "/login"),
            type: "primary",
          })
        } else if (error.status === 403) {
          recoveryActions.push({
            label: "Contact Support",
            action: () => window.open("mailto:support@life-admin.com", "_blank"),
            type: "primary",
          })
        } else if (error.status >= 500) {
          recoveryActions.push({
            label: "Retry",
            action: () => window.location.reload(),
            type: "primary",
          })
          recoveryActions.push({
            label: "Report Issue",
            action: () => window.open("https://github.com/your-repo/issues", "_blank"),
            type: "secondary",
          })
        }
      }

      // Always add a generic retry action
      if (recoveryActions.length === 0) {
        recoveryActions.push({
          label: "Try Again",
          action: () => window.location.reload(),
          type: "primary",
        })
      }

      const errorWithRecovery: ErrorWithRecovery = { message, code, recoveryActions }

      dispatch({
        type: "ADD_NOTIFICATION",
        payload: {
          type: "error",
          title: `Failed to ${context}`,
          message,
          actions: recoveryActions,
        },
      })

      return errorWithRecovery
    },
    [dispatch],
  )

  // Dashboard stats
  const fetchDashboardStats = useCallback(async () => {
    try {
      const stats = await LifeAdminService.getDashboardStats()
      dispatch({ type: "SET_DASHBOARD_STATS", payload: stats })
      return stats
    } catch (error) {
      return handleError(error, "load dashboard stats")
    }
  }, [dispatch, handleError])

  // Finance transactions with optimistic updates
  const fetchTransactions = useCallback(
    async (params?: PageRequest) => {
      dispatch({ type: "SET_LOADING", payload: { key: "transactions", loading: true } })

      try {
        const response = await LifeAdminService.getTransactions(params)
        dispatch({ type: "SET_TRANSACTIONS", payload: response })

        dispatch({
          type: "ADD_NOTIFICATION",
          payload: {
            type: "success",
            title: "Transactions loaded",
            message: `Loaded ${response.content.length} transactions`,
          },
        })

        return response
      } catch (error) {
        return handleError(error, "load transactions")
      } finally {
        dispatch({ type: "SET_LOADING", payload: { key: "transactions", loading: false } })
      }
    },
    [dispatch, handleError],
  )

  const createTransaction = useCallback(
    async (transaction: CreateFinanceTransactionRequest) => {
      // Optimistic update
      const optimisticTransaction = {
        id: `temp-${Date.now()}`,
        ...transaction,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      dispatch({ type: "ADD_TRANSACTION", payload: optimisticTransaction })

      try {
        const newTransaction = await LifeAdminService.createTransaction(transaction)

        // Replace optimistic update with real data
        dispatch({
          type: "REPLACE_TRANSACTION",
          payload: { tempId: optimisticTransaction.id, transaction: newTransaction },
        })

        dispatch({
          type: "ADD_NOTIFICATION",
          payload: {
            type: "success",
            title: "Transaction created",
            message: `${transaction.type === "INCOME" ? "Income" : "Expense"} of $${transaction.amount} recorded`,
          },
        })

        return newTransaction
      } catch (error) {
        // Remove optimistic update on error
        dispatch({ type: "REMOVE_TRANSACTION", payload: optimisticTransaction.id })
        throw handleError(error, "create transaction")
      }
    },
    [dispatch, handleError],
  )

  // Projects with optimistic updates
  const fetchProjects = useCallback(
    async (params?: PageRequest) => {
      dispatch({ type: "SET_LOADING", payload: { key: "projects", loading: true } })

      try {
        const response = await LifeAdminService.getProjects(params)
        dispatch({ type: "SET_PROJECTS", payload: response })
        return response
      } catch (error) {
        return handleError(error, "load projects")
      } finally {
        dispatch({ type: "SET_LOADING", payload: { key: "projects", loading: false } })
      }
    },
    [dispatch, handleError],
  )

  const createProject = useCallback(
    async (project: CreateProjectRequest) => {
      const optimisticProject = {
        id: `temp-${Date.now()}`,
        ...project,
        status: "PLANNING" as const,
        progress: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      dispatch({ type: "ADD_PROJECT", payload: optimisticProject })

      try {
        const newProject = await LifeAdminService.createProject(project)
        dispatch({ type: "REPLACE_PROJECT", payload: { tempId: optimisticProject.id, project: newProject } })

        dispatch({
          type: "ADD_NOTIFICATION",
          payload: {
            type: "success",
            title: "Project created",
            message: `${project.name} has been created successfully`,
          },
        })

        return newProject
      } catch (error) {
        dispatch({ type: "REMOVE_PROJECT", payload: optimisticProject.id })
        throw handleError(error, "create project")
      }
    },
    [dispatch, handleError],
  )

  return {
    // State
    dashboardStats: state.dashboardStats,
    transactions: state.transactions,
    projects: state.projects,
    goals: state.goals,
    tasks: state.tasks,
    loading: state.loading,

    // Actions
    fetchDashboardStats,
    fetchTransactions,
    createTransaction,
    fetchProjects,
    createProject,
  }
}
