import api from "@/lib/axios"

import type {
  AdminOrdersResponse,
  GetOrdersParams,
  OrderStatus,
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


