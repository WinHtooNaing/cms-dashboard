import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { useTable, type SortingState } from "@tanstack/react-table"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Search, X } from "lucide-react"
import { useSearchParams } from "react-router-dom"
import { getOrders } from "@/service/order.service"
import type { OrderStatus } from "@/types/order"
import { columns, type OrderTableRow } from "./column"
import { features } from "./data-table-features"
import OrderTableSkeleton from "../skeletons/OrderTableSkeleton"

const PAGE_SIZE = 10
const PAGE_SIZES = [8, 10, 20, 50, 100]
const MAX_PAGE = 10_000
const ORDER_STATUSES: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
]

const EMPTY_ORDERS: OrderTableRow[] = []

const parseQueryInt = (
  value: string | null,
  fallback: number,
  maximum: number
) => {
  if (!value || !/^\d+$/.test(value)) return fallback

  const parsedValue = Number(value)
  return parsedValue > 0 && parsedValue <= maximum ? parsedValue : fallback
}

const OrderDataTable = () => {
  const [search, setSearch] = useState("")
  const [searchParams, setSearchParams] = useSearchParams()
  const page = parseQueryInt(searchParams.get("page"), 1, MAX_PAGE)
  const pageSize = parseQueryInt(searchParams.get("limit"), PAGE_SIZE, 100)
  const [status, setStatus] = useState<OrderStatus | "ALL">("ALL")

  const [sorting, setSorting] = useState<SortingState>([])

  const { data, isPending, isFetching, isError, error } = useQuery({
    queryKey: ["admin", "orders", page, pageSize, status],

    queryFn: () =>
      getOrders({
        page,
        limit: pageSize,
        ...(status !== "ALL" && { status }),
      }),

    placeholderData: (previousData) => previousData,
  })
  const rows: OrderTableRow[] =
    data?.data.items.map((order) => ({
      id: order.id,
      orderNumber: order.orderNumber,
      shippingName: order.shippingName ?? order.userId,
      totalAmount: Number(order.totalAmount ?? 0),
      status: order.status,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      createdAt: order.createdAt ?? "",
      itemCount:
        order.items?.reduce((total, item) => total + (item.quantity ?? 1), 0) ??
        0,
    })) ?? EMPTY_ORDERS

  const filteredRows = rows.filter((order) => {
    const searchTerm = search.toLowerCase().trim()

    if (!searchTerm) return true

    return (
      order.orderNumber.toLowerCase().includes(searchTerm) ||
      order.shippingName.toLowerCase().includes(searchTerm) ||
      order.id.toLowerCase().includes(searchTerm)
    )
  })

  const pagination = data?.data.pagination

  const currentPage = pagination?.page ?? page
  const totalPages = pagination?.totalPages ?? 1
  const totalOrders = pagination?.total ?? 0
  const firstOrder = totalOrders > 0 ? (currentPage - 1) * pageSize + 1 : 0
  const lastOrder = Math.min(currentPage * pageSize, totalOrders)

  const updatePagination = (nextPage: number, nextPageSize = pageSize) => {
    setSearchParams((previousParams) => {
      const nextParams = new URLSearchParams(previousParams)
      nextParams.set("page", String(nextPage))
      nextParams.set("limit", String(nextPageSize))
      return nextParams
    })
  }

  const table = useTable({
    features,
    data: filteredRows,
    columns,
    state: {
      sorting,
    },

    onSortingChange: setSorting,
  })

  const handleStatusChange = (value: OrderStatus | "ALL" | null) => {
    if (value === null) return

    setStatus(value)
    updatePagination(1)
  }

  const handleResetFilters = () => {
    setStatus("ALL")
    updatePagination(1)
  }

  const hasActiveFilter = status !== "ALL"

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2">
          {/* Search */}
          <div className="relative">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              placeholder="Search orders..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pr-9 pl-9 sm:w-64"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            )}
          </div>

          {/* Status Filter */}
          <Select value={status} onValueChange={handleStatusChange}>
            <SelectTrigger className="w-45">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="ALL">All Status</SelectItem>

              {ORDER_STATUSES.map((item) => (
                <SelectItem key={item} value={item}>
                  {item}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {hasActiveFilter && (
            <Button variant="ghost" size="sm" onClick={handleResetFilters}>
              Reset
            </Button>
          )}
        </div>

        {isFetching && (
          <span className="text-sm text-muted-foreground">
            Updating orders...
          </span>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder ? null : (
                      <table.FlexRender header={header} />
                    )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>

          <TableBody>
            {isPending ? (
              <OrderTableSkeleton columnCount={columns.length} rowCount={5} />
            ) : isError ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center text-destructive"
                >
                  {error instanceof Error
                    ? error.message
                    : "Failed to load orders."}
                </TableCell>
              </TableRow>
            ) : table.getRowModel().rows.length > 0 ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getAllCells().map((cell) => (
                    <TableCell key={cell.id}>
                      <table.FlexRender cell={cell} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  {search.trim()
                    ? "No orders match your search."
                    : "No orders found."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
        <p className="text-sm text-muted-foreground">
          Showing {firstOrder}–{lastOrder} of {totalOrders} orders
        </p>

        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Rows per page</span>
          <Select
            value={String(pageSize)}
            onValueChange={(value) => {
              if (value !== null) updatePagination(1, Number(value))
            }}
          >
            <SelectTrigger className="w-20">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PAGE_SIZES.map((size) => (
                <SelectItem key={size} value={String(size)}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <span className="text-sm text-muted-foreground">
            Page {currentPage} of {totalPages}
          </span>

          <Button
            variant="outline"
            size="sm"
            onClick={() => updatePagination(page - 1)}
            disabled={currentPage <= 1 || isFetching}
          >
            Previous
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => updatePagination(page + 1)}
            disabled={currentPage >= totalPages || isFetching}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  )
}

export default OrderDataTable
