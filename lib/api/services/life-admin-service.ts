import { apiClient } from "../api-client"
import type {
  FinanceTransaction,
  Project,
  Goal,
  Task,
  DashboardStats,
  CreateFinanceTransactionRequest,
  CreateProjectRequest,
  CreateGoalRequest,
  CreateTaskRequest,
  PaginatedResponse,
  PageRequest,
} from "../types"

export class LifeAdminService {
  /**
   * Get dashboard statistics
   */
  static async getDashboardStats(): Promise<DashboardStats> {
    try {
      const response = await apiClient.get<DashboardStats>("/dashboard/stats")
      return response.data
    } catch (error) {
      // Return dummy data for development
      return {
        totalProjects: 12,
        activeProjects: 8,
        completedTasks: 156,
        pendingTasks: 23,
        monthlyIncome: 8500,
        monthlyExpenses: 4200,
        completedGoals: 7,
        activeGoals: 15,
      }
    }
  }

  /**
   * Finance Transactions
   */
  static async getTransactions(params?: PageRequest): Promise<PaginatedResponse<FinanceTransaction>> {
    try {
      const searchParams = new URLSearchParams()
      if (params?.page !== undefined) searchParams.set("page", params.page.toString())
      if (params?.size !== undefined) searchParams.set("size", params.size.toString())

      const endpoint = `/finance/transactions${searchParams.toString() ? `?${searchParams.toString()}` : ""}`
      const response = await apiClient.get<PaginatedResponse<FinanceTransaction>>(endpoint)
      return response.data
    } catch (error) {
      // Return dummy data for development
      const dummyTransactions: FinanceTransaction[] = [
        {
          id: "1",
          amount: 3500,
          description: "Salary",
          category: "Income",
          type: "INCOME",
          date: "2024-01-15",
          account: "Main Account",
          tags: ["salary", "work"],
          createdAt: "2024-01-15T10:00:00Z",
          updatedAt: "2024-01-15T10:00:00Z",
        },
        {
          id: "2",
          amount: 1200,
          description: "Rent Payment",
          category: "Housing",
          type: "EXPENSE",
          date: "2024-01-01",
          account: "Main Account",
          tags: ["rent", "housing"],
          createdAt: "2024-01-01T09:00:00Z",
          updatedAt: "2024-01-01T09:00:00Z",
        },
      ]

      return {
        content: dummyTransactions,
        totalElements: dummyTransactions.length,
        totalPages: 1,
        size: params?.size || 20,
        number: params?.page || 0,
        first: true,
        last: true,
        empty: false,
      }
    }
  }

  static async createTransaction(transaction: CreateFinanceTransactionRequest): Promise<FinanceTransaction> {
    const response = await apiClient.post<FinanceTransaction>("/finance/transactions", transaction)
    return response.data
  }

  /**
   * Projects
   */
  static async getProjects(params?: PageRequest): Promise<PaginatedResponse<Project>> {
    try {
      const searchParams = new URLSearchParams()
      if (params?.page !== undefined) searchParams.set("page", params.page.toString())
      if (params?.size !== undefined) searchParams.set("size", params.size.toString())

      const endpoint = `/projects${searchParams.toString() ? `?${searchParams.toString()}` : ""}`
      const response = await apiClient.get<PaginatedResponse<Project>>(endpoint)
      return response.data
    } catch (error) {
      // Return dummy data for development
      const dummyProjects: Project[] = [
        {
          id: "1",
          name: "E-commerce Platform",
          description: "Building a modern e-commerce platform with React and Spring Boot",
          status: "IN_PROGRESS",
          priority: "HIGH",
          startDate: "2024-01-01",
          endDate: "2024-06-30",
          progress: 65,
          budget: 50000,
          tags: ["web", "ecommerce", "react"],
          createdAt: "2024-01-01T00:00:00Z",
          updatedAt: "2024-01-15T12:00:00Z",
        },
        {
          id: "2",
          name: "Mobile App Development",
          description: "Cross-platform mobile app for task management",
          status: "PLANNING",
          priority: "MEDIUM",
          startDate: "2024-03-01",
          endDate: "2024-09-30",
          progress: 15,
          budget: 30000,
          tags: ["mobile", "react-native", "productivity"],
          createdAt: "2024-01-10T00:00:00Z",
          updatedAt: "2024-01-10T00:00:00Z",
        },
      ]

      return {
        content: dummyProjects,
        totalElements: dummyProjects.length,
        totalPages: 1,
        size: params?.size || 20,
        number: params?.page || 0,
        first: true,
        last: true,
        empty: false,
      }
    }
  }

  static async createProject(project: CreateProjectRequest): Promise<Project> {
    const response = await apiClient.post<Project>("/projects", project)
    return response.data
  }

  /**
   * Goals
   */
  static async getGoals(params?: PageRequest): Promise<PaginatedResponse<Goal>> {
    try {
      const searchParams = new URLSearchParams()
      if (params?.page !== undefined) searchParams.set("page", params.page.toString())
      if (params?.size !== undefined) searchParams.set("size", params.size.toString())

      const endpoint = `/goals${searchParams.toString() ? `?${searchParams.toString()}` : ""}`
      const response = await apiClient.get<PaginatedResponse<Goal>>(endpoint)
      return response.data
    } catch (error) {
      // Return dummy data for development
      const dummyGoals: Goal[] = [
        {
          id: "1",
          title: "Save $10,000 Emergency Fund",
          description: "Build emergency fund for financial security",
          category: "FINANCIAL",
          targetValue: 10000,
          currentValue: 6500,
          unit: "USD",
          deadline: "2024-12-31",
          status: "IN_PROGRESS",
          createdAt: "2024-01-01T00:00:00Z",
          updatedAt: "2024-01-15T00:00:00Z",
        },
        {
          id: "2",
          title: "Launch Startup",
          description: "Successfully launch and validate business idea",
          category: "BUSINESS",
          targetValue: 1,
          currentValue: 0.7,
          unit: "milestone",
          deadline: "2024-08-31",
          status: "IN_PROGRESS",
          projectId: "1",
          createdAt: "2024-01-01T00:00:00Z",
          updatedAt: "2024-01-15T00:00:00Z",
        },
      ]

      return {
        content: dummyGoals,
        totalElements: dummyGoals.length,
        totalPages: 1,
        size: params?.size || 20,
        number: params?.page || 0,
        first: true,
        last: true,
        empty: false,
      }
    }
  }

  static async createGoal(goal: CreateGoalRequest): Promise<Goal> {
    const response = await apiClient.post<Goal>("/goals", goal)
    return response.data
  }

  /**
   * Tasks
   */
  static async getTasks(params?: PageRequest): Promise<PaginatedResponse<Task>> {
    try {
      const searchParams = new URLSearchParams()
      if (params?.page !== undefined) searchParams.set("page", params.page.toString())
      if (params?.size !== undefined) searchParams.set("size", params.size.toString())

      const endpoint = `/tasks${searchParams.toString() ? `?${searchParams.toString()}` : ""}`
      const response = await apiClient.get<PaginatedResponse<Task>>(endpoint)
      return response.data
    } catch (error) {
      // Return dummy data for development
      const dummyTasks: Task[] = [
        {
          id: "1",
          title: "Design user authentication flow",
          description: "Create wireframes and user flow for login/registration",
          status: "COMPLETED",
          priority: "HIGH",
          dueDate: "2024-01-20",
          projectId: "1",
          tags: ["design", "auth", "ux"],
          estimatedHours: 8,
          actualHours: 6,
          createdAt: "2024-01-10T00:00:00Z",
          updatedAt: "2024-01-18T00:00:00Z",
        },
        {
          id: "2",
          title: "Implement payment gateway",
          description: "Integrate Stripe payment processing",
          status: "IN_PROGRESS",
          priority: "HIGH",
          dueDate: "2024-01-25",
          projectId: "1",
          tags: ["backend", "payments", "stripe"],
          estimatedHours: 12,
          actualHours: 8,
          createdAt: "2024-01-15T00:00:00Z",
          updatedAt: "2024-01-20T00:00:00Z",
        },
        {
          id: "3",
          title: "Buy groceries",
          description: "Weekly grocery shopping",
          status: "TODO",
          priority: "MEDIUM",
          dueDate: "2024-01-22",
          tags: ["personal", "errands"],
          estimatedHours: 2,
          createdAt: "2024-01-20T00:00:00Z",
          updatedAt: "2024-01-20T00:00:00Z",
        },
      ]

      return {
        content: dummyTasks,
        totalElements: dummyTasks.length,
        totalPages: 1,
        size: params?.size || 20,
        number: params?.page || 0,
        first: true,
        last: true,
        empty: false,
      }
    }
  }

  static async createTask(task: CreateTaskRequest): Promise<Task> {
    const response = await apiClient.post<Task>("/tasks", task)
    return response.data
  }

  static async updateTask(id: string, updates: Partial<Task>): Promise<Task> {
    const response = await apiClient.put<Task>(`/tasks/${id}`, updates)
    return response.data
  }
}
