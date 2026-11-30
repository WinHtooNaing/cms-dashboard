export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"

export interface OrderApiItem {
  id: string
  orderNumber: string
  userId: string
  status: OrderStatus
  paymentMethod: string
  paymentStatus: string
  totalAmount: string
  currency: string

  shippingName?: string
  createdAt?: string
  items?: {
    quantity?: number
  }[]
}

export interface OrderPagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface AdminOrdersResponse {
  success: boolean
  data: {
    items: OrderApiItem[]
    pagination: OrderPagination
  }
  timestamp: string
  path: string
}

export interface GetOrdersParams {
  page?: number
  limit?: number
  status?: OrderStatus
}

export interface UpdateOrderStatusResponse {
  id: string
  orderNumber: string
  status: OrderStatus
  confirmedAt?: string
}