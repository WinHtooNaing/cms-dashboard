import axios from "axios"
import api from "@/lib/axios"
import type { AuthUser } from "@/lib/auth"
import { clearAuthStorage } from "@/lib/auth"

let logoutRefreshToken: string | null = null

export interface LoginResponse {
  user: AuthUser
  permissions: string[]
  accessToken: string
  refreshToken?: string
}

export interface CurrentUserResponse {
  user: AuthUser
  permissions: string[]
}

export interface LoginPayload {
  email: string
  password: string
}

interface ApiResponse<T> {
  success: boolean
  data: T
  timestamp: string
  path: string
}

interface RefreshResponse {
  accessToken: string
}

export const loginUser = async (
  payload: LoginPayload
): Promise<LoginResponse> => {
  const response = await api.post<ApiResponse<LoginResponse>>(
    "/auth/login",
    payload
  )

  return response.data.data
}
export const storeAuthSession = (data: LoginResponse) => {
  localStorage.setItem("accessToken", data.accessToken)
  localStorage.setItem("user", JSON.stringify(data.user))
  localStorage.removeItem("refreshToken")
  logoutRefreshToken = data.refreshToken ?? null
}

export const fetchCurrentUser = async (): Promise<CurrentUserResponse> => {
  const response = await api.get<ApiResponse<CurrentUserResponse>>("/auth/me")
  return response.data.data
}

export async function logoutUser() {
  const accessToken = localStorage.getItem("accessToken")
  const logoutPayload = logoutRefreshToken
    ? { refreshToken: logoutRefreshToken }
    : undefined

  const logoutRequest = api.post(
    "/auth/logout",
    logoutPayload,
    {
      headers: accessToken
        ? { Authorization: `Bearer ${accessToken}` }
        : undefined,
    }
  )

  clearAuthStorage()
  logoutRefreshToken = null

  try {
    try {
      await logoutRequest
    } catch (error) {
      if (!axios.isAxiosError(error) || error.response?.status !== 401) {
        throw error
      }

      // The access token can expire before logout is clicked. Refresh through
      // the HttpOnly cookie, then retry logout once with the fresh access token.
      const refreshResponse = await api.post<ApiResponse<RefreshResponse>>(
        "/auth/refresh"
      )
      const refreshedAccessToken = refreshResponse.data.data.accessToken

      if (!refreshedAccessToken) {
        throw new Error("Refresh response did not contain an access token", {
          cause: error,
        })
      }

      await api.post("/auth/logout", logoutPayload, {
        headers: {
          Authorization: `Bearer ${refreshedAccessToken}`,
        },
      })
    }
  } finally {
    clearAuthStorage()
    logoutRefreshToken = null
  }
}
