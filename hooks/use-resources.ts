"use client"

import { useCallback } from "react"
import { useAppStore } from "@/lib/store/app-store"
import { ResourceService } from "@/lib/api/services/resource-service"
import { ApiClientError } from "@/lib/api/api-client"
import type { CreateResourceRequest, UpdateResourceRequest, PageRequest } from "@/lib/api/types"

export function useResources() {
  const { state, dispatch } = useAppStore()
  const { resources } = state

  // Fetch resources with caching
  const fetchResources = useCallback(
    async (params?: PageRequest, forceRefresh = false) => {
      const cacheKey = `resources-${JSON.stringify(params || {})}`
      const cached = state.cache[cacheKey]

      // Use cache if available and not expired, unless force refresh
      if (cached && !forceRefresh && Date.now() - cached.timestamp < cached.ttl) {
        dispatch({
          type: "SET_RESOURCES",
          payload: {
            items: cached.data.content,
            pagination: {
              page: cached.data.number,
              size: cached.data.size,
              totalElements: cached.data.totalElements,
              totalPages: cached.data.totalPages,
            },
          },
        })
        return
      }

      dispatch({ type: "SET_RESOURCES_LOADING", payload: true })

      try {
        const response = await ResourceService.getResources(params)

        // Update state
        dispatch({
          type: "SET_RESOURCES",
          payload: {
            items: response.content,
            pagination: {
              page: response.number,
              size: response.size,
              totalElements: response.totalElements,
              totalPages: response.totalPages,
            },
          },
        })

        // Cache the response
        dispatch({
          type: "SET_CACHE",
          payload: {
            key: cacheKey,
            data: response,
            ttl: 300000, // 5 minutes
          },
        })

        dispatch({
          type: "ADD_NOTIFICATION",
          payload: {
            type: "success",
            title: "Resources loaded",
            message: `Loaded ${response.content.length} resources`,
          },
        })
      } catch (error) {
        const errorMessage = error instanceof ApiClientError ? error.message : "Failed to fetch resources"
        dispatch({ type: "SET_RESOURCES_ERROR", payload: errorMessage })
        dispatch({
          type: "ADD_NOTIFICATION",
          payload: {
            type: "error",
            title: "Failed to load resources",
            message: errorMessage,
          },
        })
      }
    },
    [state.cache, dispatch],
  )

  // Create resource with optimistic update
  const createResource = useCallback(
    async (resource: CreateResourceRequest) => {
      try {
        const newResource = await ResourceService.createResource(resource)

        dispatch({ type: "ADD_RESOURCE", payload: newResource })
        dispatch({
          type: "ADD_NOTIFICATION",
          payload: {
            type: "success",
            title: "Resource created",
            message: `${newResource.name} has been created successfully`,
          },
        })

        // Clear cache to force refresh
        dispatch({ type: "CLEAR_CACHE" })

        return newResource
      } catch (error) {
        const errorMessage = error instanceof ApiClientError ? error.message : "Failed to create resource"
        dispatch({
          type: "ADD_NOTIFICATION",
          payload: {
            type: "error",
            title: "Failed to create resource",
            message: errorMessage,
          },
        })
        throw error
      }
    },
    [dispatch],
  )

  // Update resource with optimistic update
  const updateResource = useCallback(
    async (id: string, updates: UpdateResourceRequest) => {
      // Optimistic update
      const existingResource = resources.items.find((r) => r.id === id)
      if (existingResource) {
        const optimisticResource = { ...existingResource, ...updates }
        dispatch({ type: "UPDATE_RESOURCE", payload: optimisticResource })
      }

      try {
        const updatedResource = await ResourceService.updateResource(id, updates)

        dispatch({ type: "UPDATE_RESOURCE", payload: updatedResource })
        dispatch({
          type: "ADD_NOTIFICATION",
          payload: {
            type: "success",
            title: "Resource updated",
            message: `${updatedResource.name} has been updated successfully`,
          },
        })

        // Clear cache to force refresh
        dispatch({ type: "CLEAR_CACHE" })

        return updatedResource
      } catch (error) {
        // Revert optimistic update on error
        if (existingResource) {
          dispatch({ type: "UPDATE_RESOURCE", payload: existingResource })
        }

        const errorMessage = error instanceof ApiClientError ? error.message : "Failed to update resource"
        dispatch({
          type: "ADD_NOTIFICATION",
          payload: {
            type: "error",
            title: "Failed to update resource",
            message: errorMessage,
          },
        })
        throw error
      }
    },
    [resources.items, dispatch],
  )

  // Delete resource with optimistic update
  const deleteResource = useCallback(
    async (id: string) => {
      // Store for potential rollback
      const resourceToDelete = resources.items.find((r) => r.id === id)

      // Optimistic update
      dispatch({ type: "DELETE_RESOURCE", payload: id })

      try {
        await ResourceService.deleteResource(id)

        dispatch({
          type: "ADD_NOTIFICATION",
          payload: {
            type: "success",
            title: "Resource deleted",
            message: "Resource has been deleted successfully",
          },
        })

        // Clear cache to force refresh
        dispatch({ type: "CLEAR_CACHE" })
      } catch (error) {
        // Revert optimistic update on error
        if (resourceToDelete) {
          dispatch({ type: "ADD_RESOURCE", payload: resourceToDelete })
        }

        const errorMessage = error instanceof ApiClientError ? error.message : "Failed to delete resource"
        dispatch({
          type: "ADD_NOTIFICATION",
          payload: {
            type: "error",
            title: "Failed to delete resource",
            message: errorMessage,
          },
        })
        throw error
      }
    },
    [resources.items, dispatch],
  )

  return {
    resources: resources.items,
    pagination: resources.pagination,
    loading: resources.loading,
    error: resources.error,
    lastFetch: resources.lastFetch,
    fetchResources,
    createResource,
    updateResource,
    deleteResource,
  }
}
