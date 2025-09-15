import { apiClient } from "./api-client"

/**
 * Request interceptor for logging and debugging
 */
export function setupRequestInterceptor() {
  const originalMakeRequest = (apiClient as any).makeRequest.bind(apiClient)
  ;(apiClient as any).makeRequest = async (method: string, endpoint: string, body?: any, config?: any) => {
    console.log(`[API] ${method} ${endpoint}`, { body, config })

    const startTime = Date.now()

    try {
      const result = await originalMakeRequest(method, endpoint, body, config)
      const duration = Date.now() - startTime
      console.log(`[API] ${method} ${endpoint} - Success (${duration}ms)`, result)
      return result
    } catch (error) {
      const duration = Date.now() - startTime
      console.error(`[API] ${method} ${endpoint} - Error (${duration}ms)`, error)
      throw error
    }
  }
}

/**
 * Setup API interceptors (call this in your app initialization)
 */
export function setupApiInterceptors() {
  if (process.env.NODE_ENV === "development") {
    setupRequestInterceptor()
  }
}
