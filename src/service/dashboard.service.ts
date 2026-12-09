import api from "@/lib/axios"
import type {
  DashboardApiResponse,
  DashboardCustomers,
  DashboardDateRange,
  DashboardOrders,
  DashboardOverview,
  DashboardPayments,
  DashboardProducts,
  DashboardRecentOrders,
  DashboardSales,
} from "@/types/dashboard"

const DASHBOARD_BASE = "/admin/dashboard"

async function getDashboardData<T>(
  path: string,
  params?: Record<string, string | number>
): Promise<T> {
  const response = await api.get<DashboardApiResponse<T>>(path, { params })

  if (!response.data.success) {
    throw new Error(`Dashboard request failed for ${path}`)
  }

  return response.data.data
}

export function getDashboardOverview(
  lowStockThreshold = 5
): Promise<DashboardOverview> {
  return getDashboardData(`${DASHBOARD_BASE}/overview`, { lowStockThreshold })
}

export function getDashboardSales(
  range: DashboardDateRange
): Promise<DashboardSales> {
  return getDashboardData(`${DASHBOARD_BASE}/sales`, {
    ...range,
    period: "daily",
  })
}

export function getDashboardOrders(
  range: DashboardDateRange,
  recentLimit = 6
): Promise<DashboardOrders> {
  return getDashboardData(`${DASHBOARD_BASE}/orders`, {
    ...range,
    recentLimit,
  })
}

export function getDashboardRecentOrders(
  limit = 6
): Promise<DashboardRecentOrders> {
  return getDashboardData(`${DASHBOARD_BASE}/recent-orders`, { limit })
}

export function getDashboardProducts(
  range: DashboardDateRange,
  limit = 5,
  lowStockThreshold = 5
): Promise<DashboardProducts> {
  return getDashboardData(`${DASHBOARD_BASE}/products`, {
    ...range,
    limit,
    lowStockThreshold,
  })
}

export function getDashboardCustomers(
  range: DashboardDateRange,
  limit = 5
): Promise<DashboardCustomers> {
  return getDashboardData(`${DASHBOARD_BASE}/customers`, { ...range, limit })
}

export function getDashboardPayments(
  range: DashboardDateRange
): Promise<DashboardPayments> {
  return getDashboardData(`${DASHBOARD_BASE}/payments`, {
    startDate: range.startDate,
    endDate: range.endDate,
  })
}
