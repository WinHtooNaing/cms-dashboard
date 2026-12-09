import axios from "axios"
import { clearAuthStorage } from "@/lib/auth"

interface RefreshResponse {
  accessToken: string
}

interface ApiResponse<T> {
  success: boolean
  data: T
  timestamp: string
  path: string
}

interface RetryableRequest {
  _retry?: boolean
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  headers: {
    Accept: "application/json",
  },
})

let refreshRequest: Promise<string> | null = null

api.interceptors.request.use(
  (config) => {
    const isRefreshRequest = config.url?.includes("/auth/refresh")
    const accessToken = isRefreshRequest
      ? null
      : localStorage.getItem("accessToken")

    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`
    }

    return config
  },
  (error) => Promise.reject(error)
)

api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const request = error.config as
      | (typeof error.config & RetryableRequest)
      | undefined
    const requestUrl = request?.url ?? ""
    const isAuthRequest =
      requestUrl.includes("/auth/login") ||
      requestUrl.includes("/auth/refresh") ||
      requestUrl.includes("/auth/logout")

    if (error.response?.status !== 401 || isAuthRequest || !request) {
      return Promise.reject(error)
    }

    if (request._retry) {
      clearAuthStorage()
      if (window.location.pathname !== "/login") {
        window.location.href = "/login"
      }
      return Promise.reject(error)
    }

    request._retry = true

    try {
      if (!refreshRequest) {
        refreshRequest = api
          .post<ApiResponse<RefreshResponse>>("/auth/refresh")
          .then((response) => {
            const accessToken = response.data.data.accessToken

            if (!accessToken) {
              throw new Error("Refresh response did not contain an access token")
            }

            localStorage.setItem("accessToken", accessToken)
            return accessToken
          })
          .finally(() => {
            refreshRequest = null
          })
      }

      const accessToken = await refreshRequest
      request.headers.Authorization = `Bearer ${accessToken}`
      return api(request)
    } catch (refreshError) {
      clearAuthStorage()
      if (window.location.pathname !== "/login") {
        window.location.href = "/login"
      }
      return Promise.reject(refreshError)
    }
  }
)

export default api
