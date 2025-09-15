import { apiClient } from "../api-client"
import type { User, UserProfile, PaginatedResponse, PageRequest } from "../types"

export class UserService {
  /**
   * Get current user profile
   */
  static async getCurrentUser(): Promise<UserProfile> {
    const response = await apiClient.get<UserProfile>("/users/me")
    return response.data
  }

  /**
   * Update current user profile
   */
  static async updateProfile(profile: Partial<UserProfile>): Promise<UserProfile> {
    const response = await apiClient.put<UserProfile>("/users/me", profile)
    return response.data
  }

  /**
   * Get all users (admin only)
   */
  static async getUsers(params?: PageRequest): Promise<PaginatedResponse<User>> {
    const searchParams = new URLSearchParams()
    if (params?.page !== undefined) searchParams.set("page", params.page.toString())
    if (params?.size !== undefined) searchParams.set("size", params.size.toString())
    if (params?.sort) params.sort.forEach((s) => searchParams.append("sort", s))

    const endpoint = `/users${searchParams.toString() ? `?${searchParams.toString()}` : ""}`
    const response = await apiClient.get<PaginatedResponse<User>>(endpoint)
    return response.data
  }

  /**
   * Get user by ID
   */
  static async getUserById(id: string): Promise<User> {
    const response = await apiClient.get<User>(`/users/${id}`)
    return response.data
  }

  /**
   * Update user (admin only)
   */
  static async updateUser(id: string, user: Partial<User>): Promise<User> {
    const response = await apiClient.put<User>(`/users/${id}`, user)
    return response.data
  }

  /**
   * Delete user (admin only)
   */
  static async deleteUser(id: string): Promise<void> {
    await apiClient.delete(`/users/${id}`)
  }
}
