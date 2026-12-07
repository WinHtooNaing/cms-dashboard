import api from "@/lib/axios"

import type {
  AdminOrdersResponse,
  GetOrdersParams,
  OrderPagination,
  OrderDetailsResponse,
  OrderStatus,
  PaymentAttempt,
  PaymentAttemptResponse,
  PaymentAttemptsResponse,
  UpdateOrderStatusResponse,
} from "@/types/order"

export const getOrders = async ({
  page = 1,
  limit = 10,
  status,
}: GetOrdersParams = {}): Promise<AdminOrdersResponse> => {
  const response = await api.get<AdminOrdersResponse>("/admin/orders", {
    params: {
      page,
      limit,
      ...(status && { status }),
    },
  })

  return response.data
}

export const getOrderById = async (
  id: string
): Promise<OrderDetailsResponse> => {
  const response = await api.get<OrderDetailsResponse>(`/admin/orders/${id}`)

  return response.data
}

export const getPaymentAttemptForOrder = async (
  orderId: string
): Promise<PaymentAttempt | null> => {
  const pageSize = 20
  let page = 1
  let pagination: OrderPagination

  do {
    const response = await api.get<PaymentAttemptsResponse>("/admin/payments", {
      params: { page, limit: pageSize },
    })
    const payments = response.data.data
    const paymentAttempt = payments.items.find(
      (payment) => payment.orderId === orderId
    )

    if (paymentAttempt) return paymentAttempt

    pagination = payments.pagination
    page += 1
  } while (page <= pagination.totalPages)

  return null
}

export const approveManualPayment = async (
  attemptId: string
): Promise<PaymentAttemptResponse> => {
  const response = await api.post<PaymentAttemptResponse>(
    `/admin/payments/${attemptId}/approve`
  )

  return response.data
}

export const rejectManualPayment = async (
  attemptId: string,
  reason: string
): Promise<PaymentAttemptResponse> => {
  const response = await api.post<PaymentAttemptResponse>(
    `/admin/payments/${attemptId}/reject`,
    { reason }
  )

  return response.data
}

export const collectCodPayment = async (
  orderId: string
): Promise<PaymentAttemptResponse> => {
  const response = await api.post<PaymentAttemptResponse>(
    `/admin/payments/orders/${orderId}/collect-cod`
  )

  return response.data
}

export const updateOrderStatus = async (
  id: string,
  status: OrderStatus
): Promise<UpdateOrderStatusResponse> => {
  const response = await api.patch<UpdateOrderStatusResponse>(
    `/admin/orders/${id}/status`,
    { status }
  )

  return response.data
}
