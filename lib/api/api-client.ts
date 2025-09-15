import { TokenClient } from "@/lib/auth/token-client"

export interface ApiResponse<T = any> {
  data: T
  status: number
  message?: string
}

export interface ApiError {
  message: string
  status: number
  code?: string
  details?: any
}

export class ApiClientError extends Error {
  constructor(
    public status: number,
    message: string,
    public code?: string,
    public details?: any,
  ) {
    super(message)
    this.name = "ApiClientError"
  }
}

export interface RequestConfig {
  headers?: Record<string, string>
  timeout?: number
  retries?: number
  skipAuth?: boolean
}

export class ApiClient {
  private baseUrl: string
  private defaultTimeout = 30000
  private maxRetries = 3

  constructor(baseUrl?: string) {
    this.baseUrl = baseUrl || process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080/api"
  }

  /**
   * Get access token for API requests
   * Uses client-side token status checking
   */
  private async getAccessToken(): Promise<string | null> {
    const tokenStatus = await TokenClient.getTokenStatus()
    if (!tokenStatus.isAuthenticated) return null

    // If token is close to expiry, try to refresh
    if (TokenClient.shouldRefreshToken(tokenStatus.expiresAt)) {
      const refreshed = await TokenClient.refreshTokens()
      if (!refreshed) return null
    }

    // For client-side, we rely on the server to validate tokens
    // The actual token is stored in HttpOnly cookies
    return "client-token" // Placeholder - server will use cookies
  }

  /**
   * Build request headers with authentication
   */
  private async buildHeaders(config?: RequestConfig): Promise<Record<string, string>> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...config?.headers,
    }

    if (!headers["X-Request-Id"]) {
      headers["X-Request-Id"] = `req_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
    }

    if (!config?.skipAuth) {
      const accessToken = await this.getAccessToken()
      if (accessToken) {
        headers.Authorization = `Bearer ${accessToken}`
      }
    }

    return headers
  }

  /**
   * Handle API response and errors
   */
  private async handleResponse<T>(response: Response): Promise<ApiResponse<T>> {
    const contentType = response.headers.get("content-type")
    const isJson = contentType?.includes("application/json")

    let data: any
    try {
      data = isJson ? await response.json() : await response.text()
    } catch (error) {
      data = null
    }

    if (!response.ok) {
      const errorMessage = data?.message || data?.error || `HTTP ${response.status}: ${response.statusText}`
      throw new ApiClientError(response.status, errorMessage, data?.code, data)
    }

    return {
      data,
      status: response.status,
      message: data?.message,
    }
  }

  /**
   * Make HTTP request with retry logic
   */
  private async makeRequest<T>(
    method: string,
    endpoint: string,
    body?: any,
    config?: RequestConfig,
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`
    const retries = config?.retries ?? this.maxRetries

    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const headers = await this.buildHeaders(config)

        const requestConfig: RequestInit = {
          method,
          headers,
          credentials: "include",
        }

        if (body && method !== "GET") {
          requestConfig.body = typeof body === "string" ? body : JSON.stringify(body)
        }

        // Add timeout
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), config?.timeout ?? this.defaultTimeout)

        const response = await fetch(url, {
          ...requestConfig,
          signal: controller.signal,
        })

        clearTimeout(timeoutId)

        // Handle 401 Unauthorized - try token refresh
        if (response.status === 401 && !config?.skipAuth && attempt === 0) {
          const refreshed = await TokenClient.refreshTokens()
          if (refreshed) {
            // Retry with new token
            continue
          } else {
            // Refresh failed, redirect to login
            if (typeof window !== "undefined") {
              window.location.href = "/login"
            }
            throw new ApiClientError(401, "Authentication failed")
          }
        }

        return await this.handleResponse<T>(response)
      } catch (error) {
        // Don't retry on authentication errors or client errors (4xx)
        if (error instanceof ApiClientError && error.status >= 400 && error.status < 500) {
          throw error
        }

        // Retry on network errors or server errors (5xx)
        if (attempt === retries) {
          if (error instanceof ApiClientError) {
            throw error
          }
          throw new ApiClientError(0, `Network error: ${error instanceof Error ? error.message : "Unknown error"}`)
        }

        // Wait before retry (exponential backoff)
        await new Promise((resolve) => setTimeout(resolve, Math.pow(2, attempt) * 1000))
      }
    }

    throw new ApiClientError(0, "Max retries exceeded")
  }

  /**
   * GET request
   */
  async get<T>(endpoint: string, config?: RequestConfig): Promise<ApiResponse<T>> {
    return this.makeRequest<T>("GET", endpoint, undefined, config)
  }

  /**
   * POST request
   */
  async post<T>(endpoint: string, body?: any, config?: RequestConfig): Promise<ApiResponse<T>> {
    return this.makeRequest<T>("POST", endpoint, body, config)
  }

  /**
   * PUT request
   */
  async put<T>(endpoint: string, body?: any, config?: RequestConfig): Promise<ApiResponse<T>> {
    return this.makeRequest<T>("PUT", endpoint, body, config)
  }

  /**
   * PATCH request
   */
  async patch<T>(endpoint: string, body?: any, config?: RequestConfig): Promise<ApiResponse<T>> {
    return this.makeRequest<T>("PATCH", endpoint, body, config)
  }

  /**
   * DELETE request
   */
  async delete<T>(endpoint: string, config?: RequestConfig): Promise<ApiResponse<T>> {
    return this.makeRequest<T>("DELETE", endpoint, undefined, config)
  }
}

// Export singleton instance
export const apiClient = new ApiClient()
