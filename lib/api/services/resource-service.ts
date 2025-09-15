import { apiClient } from "../api-client"
import type { Resource, CreateResourceRequest, UpdateResourceRequest, PaginatedResponse, PageRequest } from "../types"

export class ResourceService {
  /**
   * Get all resources
   */
  static async getResources(params?: PageRequest): Promise<PaginatedResponse<Resource>> {
    const searchParams = new URLSearchParams()
    if (params?.page !== undefined) searchParams.set("page", params.page.toString())
    if (params?.size !== undefined) searchParams.set("size", params.size.toString())
    if (params?.sort) params.sort.forEach((s) => searchParams.append("sort", s))

    const endpoint = `/resources${searchParams.toString() ? `?${searchParams.toString()}` : ""}`
    const response = await apiClient.get<PaginatedResponse<Resource>>(endpoint)
    return response.data
  }

  /**
   * Get resource by ID
   */
  static async getResourceById(id: string): Promise<Resource> {
    const response = await apiClient.get<Resource>(`/resources/${id}`)
    return response.data
  }

  /**
   * Create new resource
   */
  static async createResource(resource: CreateResourceRequest): Promise<Resource> {
    const response = await apiClient.post<Resource>("/resources", resource)
    return response.data
  }

  /**
   * Update resource
   */
  static async updateResource(id: string, resource: UpdateResourceRequest): Promise<Resource> {
    const response = await apiClient.put<Resource>(`/resources/${id}`, resource)
    return response.data
  }

  /**
   * Delete resource
   */
  static async deleteResource(id: string): Promise<void> {
    await apiClient.delete(`/resources/${id}`)
  }

  /**
   * Search resources
   */
  static async searchResources(query: string, params?: PageRequest): Promise<PaginatedResponse<Resource>> {
    const searchParams = new URLSearchParams({ q: query })
    if (params?.page !== undefined) searchParams.set("page", params.page.toString())
    if (params?.size !== undefined) searchParams.set("size", params.size.toString())
    if (params?.sort) params.sort.forEach((s) => searchParams.append("sort", s))

    const response = await apiClient.get<PaginatedResponse<Resource>>(`/resources/search?${searchParams.toString()}`)
    return response.data
  }
}
