import { ArrowUpRight } from "lucide-react"
import { Link, useNavigate } from "react-router-dom"

import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { DashboardRecentOrders } from "@/types/dashboard"

import { formatDashboardAmount, formatDashboardDate } from "./overview-format"
import { statusStyles } from "./overview-data"

interface RecentOrdersTableProps {
  data: DashboardRecentOrders
}

export function RecentOrdersTable({ data }: RecentOrdersTableProps) {
  const navigate = useNavigate()
  return (
    <Card className="min-w-0 gap-0 rounded-2xl border border-border py-0 shadow-sm shadow-slate-950/5 ring-0">
      <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0 border-b border-border/70 px-5 py-5 sm:px-6">
        <div>
          <CardTitle className="text-base font-semibold">Recent orders</CardTitle>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Latest activity from your store. Click an order ID to inspect or update fulfillment.
          </p>
        </div>
        <Link
          to="/order"
          className={buttonVariants({
            variant: "outline",
            size: "sm",
            className: "shrink-0 gap-1",
          })}
        >
          All orders
          <ArrowUpRight className="size-4" />
        </Link>
      </CardHeader>
      <CardContent className="px-0 pb-2">
        <div className="overflow-x-auto">
          <table className="w-full min-w-185 text-left text-sm">
            <thead>
              <tr className="border-b bg-muted/40 text-xs text-muted-foreground">
                <th className="px-6 py-3 font-medium">Order</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Payment</th>
                <th className="px-4 py-3 text-right font-medium">Amount</th>
                <th className="px-6 py-3 text-right font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((order) => {
                const customerName =
                  order.customer?.name ?? order.shippingName ?? "Customer"
                const initials = customerName
                  .split(/\s+/)
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((part) => part[0])
                  .join("")
                  .toUpperCase()

                return (
                  <tr
                    key={order.id}
                    className="border-b last:border-0 hover:bg-muted/25 cursor-pointer"
                    tabIndex={0}
                    role="link"
                    aria-label={`View order ${order.orderNumber}`}
                    onClick={(event) => {
                      if ((event.target as HTMLElement).closest("a,button")) return
                      navigate(`/order/${order.id}`)
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault()
                        navigate(`/order/${order.id}`)
                      }
                    }}
                  >
                    <td className="px-6 py-3.5 font-medium whitespace-nowrap">
                      <Link
                        to={`/order/${order.id}`}
                        className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                      >
                        {order.orderNumber}
                      </Link>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <span className="flex size-7 items-center justify-center rounded-full bg-muted text-[10px] font-semibold text-muted-foreground">
                          {initials}
                        </span>
                        {customerName}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge
                        variant="outline"
                        className={`font-medium capitalize whitespace-nowrap ${statusStyles[order.status]}`}
                      >
                        {order.status.toLowerCase()}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-medium capitalize ${
                          order.paymentStatus === "PAID"
                            ? "text-emerald-700 dark:text-emerald-400"
                            : order.paymentStatus === "PENDING" ||
                                order.paymentStatus === "UNDER_REVIEW"
                              ? "text-amber-700 dark:text-amber-400"
                              : "text-muted-foreground"
                        }`}
                      >
                        <span
                          className={`size-1.5 rounded-full ${
                            order.paymentStatus === "PAID"
                              ? "bg-emerald-500"
                              : order.paymentStatus === "PENDING" ||
                                  order.paymentStatus === "UNDER_REVIEW"
                                ? "bg-amber-500"
                                : "bg-muted-foreground"
                          }`}
                        />
                        {order.paymentStatus.toLowerCase().replaceAll("_", " ")}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold whitespace-nowrap tabular-nums">
                      {formatDashboardAmount(order.totalAmount)} Ks
                    </td>
                    <td className="px-6 py-3.5 text-right text-xs whitespace-nowrap text-muted-foreground">
                      {formatDashboardDate(order.createdAt)}
                    </td>
                  </tr>
                )
              })}
              {data.items.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-8 text-center text-sm text-muted-foreground"
                  >
                    No recent orders found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}
