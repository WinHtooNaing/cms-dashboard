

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
  const logoutRequest = api.post(
    "/auth/logout",
    logoutRefreshToken ? { refreshToken: logoutRefreshToken } : undefined,
    {
      headers: accessToken
        ? { Authorization: `Bearer ${accessToken}` }
        : undefined,
    }
  )

  clearAuthStorage()
  logoutRefreshToken = null

  try {
    await logoutRequest
  } finally {
    clearAuthStorage()
    logoutRefreshToken = null
  }
}
