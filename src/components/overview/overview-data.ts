import { Package, ShoppingBag, UsersRound, Wallet } from "lucide-react"

import type { DashboardOrderStatus } from "@/types/dashboard"

export const metricIcons = {
  revenue: {
    label: "Total revenue",
    unit: "Ks",
    icon: Wallet,
    tone: "text-sky-700 bg-sky-50 dark:bg-sky-950/50 dark:text-sky-300",
  },
  orders: {
    label: "Total orders",
    unit: "orders",
    icon: ShoppingBag,
    tone: "text-violet-700 bg-violet-50 dark:bg-violet-950/50 dark:text-violet-300",
  },
  customers: {
    label: "Customers",
    unit: "customers",
    icon: UsersRound,
    tone: "text-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 dark:text-emerald-300",
  },
  products: {
    label: "Products",
    unit: "products",
    icon: Package,
    tone: "text-amber-700 bg-amber-50 dark:bg-amber-950/50 dark:text-amber-300",
  },
} as const

export const orderStatusColors: Record<DashboardOrderStatus, string> = {
  PENDING: "#f59e0b",
  CONFIRMED: "#6366f1",
  PROCESSING: "#f97316",
  SHIPPED: "#0ea5e9",
  DELIVERED: "#10b981",
  CANCELLED: "#f43f5e",
}

export const statusStyles: Record<DashboardOrderStatus, string> = {
  PENDING:
    "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300",
  SHIPPED:
    "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900 dark:bg-sky-950/50 dark:text-sky-300",
  CONFIRMED:
    "border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-300",
  CANCELLED:
    "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300",
  DELIVERED:
    "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300",
  PROCESSING:
    "border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-900 dark:bg-orange-950/50 dark:text-orange-300",
}
