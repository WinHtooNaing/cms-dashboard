import { createColumnHelper } from "@tanstack/react-table"
import { ArrowUpDown } from "lucide-react"
import { Link } from "react-router-dom"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { OrderTableFeatures } from "./data-table-features"
import OrderActions from "./OrderAction"
import type { OrderStatus } from "@/types/order"

export type OrderTableRow = {
  id: string
  orderNumber: string
  shippingName: string
  totalAmount: number
  status: OrderStatus
  paymentMethod: string
  paymentStatus: string
  createdAt: string
  itemCount: number
}

const columnHelper = createColumnHelper<OrderTableFeatures, OrderTableRow>()

const formatPrice = (price: number) => `${price.toLocaleString("en-US")} Ks`

const getStatusColor = (status: OrderStatus) => {
  switch (status) {
    case "PENDING":
      return "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300"
    case "CONFIRMED":
      return "border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-300"
    case "PROCESSING":
      return "border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-900 dark:bg-orange-950/50 dark:text-orange-300"
    case "SHIPPED":
      return "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900 dark:bg-sky-950/50 dark:text-sky-300"
    case "DELIVERED":
      return "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300"
    case "CANCELLED":
      return "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300"
    default:
      return "border-border bg-muted text-muted-foreground"
  }
}

export const columns = columnHelper.columns([
  columnHelper.accessor("orderNumber", {
    header: "Order #",
    cell: ({ row }) => (
      <Link
        to={`/order/${row.original.id}`}
        className="font-semibold text-primary hover:underline"
      >
        {row.original.orderNumber.slice(0, 10)}
      </Link>
    ),
  }),
  columnHelper.accessor(
    (row) => `${row.id} ${row.orderNumber} ${row.shippingName}`,
    {
      id: "customer",
      header: "Customer",
      filterFn: "includesString",
      cell: ({ row }) => (
        <div className="space-y-0.5">
          <p className="font-medium">{row.original.shippingName}</p>
          <p className="text-[11px] text-muted-foreground uppercase">
            {row.original.paymentMethod} · {row.original.paymentStatus.toLowerCase().replaceAll("_", " ")}
          </p>
        </div>
      ),
    }
  ),
  columnHelper.accessor("itemCount", {
    header: "Products",
    cell: ({ row }) => <span className="tabular-nums">{row.original.itemCount} items</span>,
  }),
  columnHelper.accessor("createdAt", {
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Order Date
        <ArrowUpDown className="ml-2 size-4" />
      </Button>
    ),
    cell: ({ row }) => (
      <span className="text-muted-foreground">{new Date(row.original.createdAt).toLocaleDateString()}</span>
    ),
  }),
  columnHelper.accessor("totalAmount", {
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Total Amount
        <ArrowUpDown className="ml-2 size-4" />
      </Button>
    ),
    cell: ({ row }) => (
      <span className="font-semibold tabular-nums">
        {formatPrice(row.original.totalAmount)}
      </span>
    ),
  }),
  columnHelper.accessor("status", {
    header: "Status",
    cell: ({ row }) => (
      <Badge variant="outline" className={`font-medium capitalize ${getStatusColor(row.original.status)}`}>
        {row.original.status.toLowerCase()}
      </Badge>
    ),
  }),
  columnHelper.display({
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      return (
        <OrderActions
          status={row.original.status}
          id={row.original.id}
          paymentMethod={row.original.paymentMethod}
          paymentStatus={row.original.paymentStatus}
        />
      )
    },
  }),
])
