export type OrderStatus =
  "PENDING" | "CONFIRMED" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED"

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

export interface OrderDetailsItem {
  id: string
  productId: string
  productName: string
  unitPrice: string
  quantity: number
  subtotal: string
}

export interface OrderDetails {
  id: string
  orderNumber: string
  userId: string
  totalAmount: string
  status: OrderStatus
  paymentMethod: string
  paymentStatus: string
  shippingName: string
  shippingPhone: string
  shippingAddress: string
  note: string | null
  paymentProof?: string | null
  createdAt: string
  updatedAt: string
  items: OrderDetailsItem[]
}

export interface OrderDetailsResponse {
  success: boolean
  data: OrderDetails
  timestamp: string
  path: string
}

export interface PaymentAttempt {
  id: string
  orderId: string
  method: string
  providerCode: string | null
  status: string
  amount: string
  currency: string
  transactionReference: string | null
  proofUrl: string | null
  rejectionReason: string | null
  submittedAt: string
  reviewedAt: string | null
  paidAt: string | null
  createdAt: string
  updatedAt: string
}

export interface PaymentAttemptsResponse {
  success: boolean
  data: {
    items: PaymentAttempt[]
    pagination: OrderPagination
  }
  timestamp: string
  path: string
}

export interface PaymentAttemptResponse {
  success: boolean
  data: PaymentAttempt
  timestamp: string
  path: string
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
