import { ArrowUpRight } from "lucide-react"
import { Link } from "react-router-dom"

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
  return (
    <Card className="min-w-0 rounded-xl border-border/70 shadow-sm shadow-slate-950/[0.025]">
      <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0">
        <div>
          <CardTitle className="text-[15px]">Recent orders</CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">
            Latest activity from your store.
          </p>
        </div>
        <Link
          to="/order"
          className={buttonVariants({
            variant: "ghost",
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
              <tr className="border-y bg-muted/30 text-xs text-muted-foreground">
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
                    className="border-b last:border-0 hover:bg-muted/20"
                  >
                    <td className="px-6 py-3.5 font-medium whitespace-nowrap">
                      {order.orderNumber}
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
                        className={`font-medium whitespace-nowrap ${statusStyles[order.status]}`}
                      >
                        {order.status.toLowerCase()}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={
                          order.paymentStatus === "PAID"
                            ? "text-emerald-700 dark:text-emerald-400"
                            : order.paymentStatus === "PENDING"
                              ? "text-amber-700 dark:text-amber-400"
                              : "text-muted-foreground"
                        }
                      >
                        {order.paymentStatus.toLowerCase()}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right font-medium whitespace-nowrap">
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
