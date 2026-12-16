import { useQuery } from "@tanstack/react-query"

import {
  getDashboardCustomers,
  getDashboardOrders,
  getDashboardOverview,
  getDashboardPayments,
  getDashboardProducts,
  getDashboardRecentOrders,
  getDashboardSales,
} from "@/service/dashboard.service"
import type { DashboardAnalytics, DashboardDateRange } from "@/types/dashboard"

export function useOverviewAnalytics(range: DashboardDateRange) {
  return useQuery<DashboardAnalytics>({
    queryKey: [
      "admin",
      "dashboard",
      "overview",
      range.startDate,
      range.endDate,
    ],
    queryFn: async () => {
      const [
        overview,
        sales,
        orders,
        recentOrders,
        products,
        customers,
        payments,
      ] = await Promise.all([
        getDashboardOverview(),
        getDashboardSales(range),
        getDashboardOrders(range),
        getDashboardRecentOrders(),
        getDashboardProducts(range),
        getDashboardCustomers(range),
        getDashboardPayments(range),
      ])

      return {
        overview,
        sales,
        orders,
        recentOrders,
        products,
        customers,
        payments,
      }
    },
  })
}
