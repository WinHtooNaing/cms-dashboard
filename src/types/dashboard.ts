export interface DashboardApiResponse<T> {
  success: boolean
  data: T
  timestamp: string
  path: string
}

export interface DashboardDateRange {
  startDate: string
  endDate: string
}

export interface DashboardOverview {
  totalRevenue: string
  totalOrders: number
  totalCustomers: number
  totalProducts: number
  pendingOrders: number
  lowStockProducts: number
  outOfStockProducts: number
  lowStockThreshold: number
}

export interface DashboardSales {
  period: "daily" | "weekly" | "monthly"
  range: { startDate: string; endDate: string }
  summary: {
    totalRevenue: string
    paidOrderCount: number
    totalOrderCount: number
    averageOrderValue: string
  }
  previousPeriod: {
    startDate: string
    endDate: string
    totalRevenue: string
    paidOrderCount: number
    revenueChangeAmount: string
    revenueChangePercent: number
  }
  highlights: {
    dailyRevenue: string
    weeklyRevenue: string
    monthlyRevenue: string
  }
  series: {
    bucket: string
    revenue: string
    paidOrders: number
    totalOrders: number
  }[]
}

export type DashboardOrderStatus =
  "PENDING" | "CONFIRMED" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED"

export interface DashboardOrderSummary {
  id: string
  orderNumber: string
  status: DashboardOrderStatus
  paymentMethod: string
  paymentStatus: string
  totalAmount: string
  shippingName?: string | null
  customer: {
    id: string
    name: string
    email: string
  } | null
  itemCount: number
  createdAt: string
}

export interface DashboardOrders {
  range: { startDate: string; endDate: string }
  totals: {
    totalOrders: number
    totalOrderAmount: string
    paidOrders: number
    paidRevenue: string
  }
  byStatus: {
    status: DashboardOrderStatus
    count: number
    totalAmount: string
  }[]
  recentOrders: DashboardOrderSummary[]
}

export interface DashboardRecentOrders {
  items: DashboardOrderSummary[]
  limit: number
}

export interface DashboardProducts {
  range: { startDate: string; endDate: string }
  summary: {
    totalProducts: number
    activeProducts: number
    inactiveProducts: number
    lowStockProducts: number
    outOfStockProducts: number
    lowStockThreshold: number
  }
  bestSellingProducts: {
    productId: string
    name: string
    sku: string
    slug: string
    price: string
    isActive: boolean
    stockQuantity: number
    unitsSold: number
    revenue: string
  }[]
  topProductsByRevenue: {
    productId: string
    name: string
    sku: string
    slug: string
    price: string
    isActive: boolean
    stockQuantity: number
    unitsSold: number
    revenue: string
  }[]
  byCategory: {
    categoryId: string
    categoryName: string
    categorySlug: string
    productCount: number
  }[]
}

export interface DashboardCustomers {
  range: { startDate: string; endDate: string }
  totalCustomers: number
  newCustomersInRange: number
  recentCustomers: {
    id: string
    name: string
    email: string
    status: string
    isActive: boolean
    createdAt: string
  }[]
  topCustomers: {
    userId: string
    name: string
    email: string
    status: string
    orderCount: number
    totalSpent: string
  }[]
}

export interface DashboardPayments {
  range: { startDate: string; endDate: string }
  totalAttempts: number
  pendingProofReviewCount: number
  byStatus: {
    status:
      "PENDING" | "UNDER_REVIEW" | "PAID" | "REJECTED" | "FAILED" | "CANCELLED"
    count: number
    totalAmount: string
  }[]
  byMethod: {
    method: "COD" | "MANUAL" | "GATEWAY" | string
    attemptCount: number
    paidOrderCount: number
    paidRevenue: string
  }[]
}

export interface DashboardAnalytics {
  overview: DashboardOverview
  sales: DashboardSales
  orders: DashboardOrders
  recentOrders: DashboardRecentOrders
  products: DashboardProducts
  customers: DashboardCustomers
  payments: DashboardPayments
}
