import { ArrowUpRight, Check, CircleAlert, Clock3, UsersRound } from "lucide-react"
import { Link } from "react-router-dom"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type {
  DashboardCustomers,
  DashboardOverview,
  DashboardPayments,
} from "@/types/dashboard"

interface StoreHighlightsCardProps {
  overview: DashboardOverview
  customers: DashboardCustomers
  payments: DashboardPayments
}

export function StoreHighlightsCard({
  overview,
  customers,
  payments,
}: StoreHighlightsCardProps) {
  return (
    <Card className="rounded-2xl border border-border shadow-sm shadow-slate-950/5 ring-0">
      <CardHeader className="border-b border-border/70 pb-4">
        <CardTitle className="text-base font-semibold">At a glance</CardTitle>
        <p className="text-sm text-muted-foreground">
          Operational signals and payment activity from your store.
        </p>
      </CardHeader>
      <CardContent className="space-y-4 pt-1">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 rounded-lg bg-emerald-50 p-2 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
            <Check className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium">Revenue is coming in</p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
              {overview.totalOrders.toLocaleString()} total orders are recorded
              in your store.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <span className="mt-0.5 rounded-lg bg-amber-50 p-2 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
            <CircleAlert className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium">
              {overview.lowStockProducts + overview.outOfStockProducts} products
              need restocking
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
              {overview.lowStockProducts} are low in stock and{" "}
              {overview.outOfStockProducts} are out of stock.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <span className="mt-0.5 rounded-lg bg-sky-50 p-2 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300">
            <UsersRound className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium">Growing customer base</p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
              {customers.newCustomersInRange} new customers in this period,{" "}
              {customers.totalCustomers} total.
            </p>
          </div>
        </div>
        <div className="flex items-center justify-between border-t pt-4 text-xs text-muted-foreground">
          <Link
            to="/order?status=PENDING"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
          >
            <Clock3 className="size-3.5" />
            Pending proof reviews
            {payments.pendingProofReviewCount > 0 && (
              <ArrowUpRight className="size-3" />
            )}
          </Link>
          <span className="font-semibold text-foreground tabular-nums">
            {payments.pendingProofReviewCount}
          </span>
        </div>
        <div className="space-y-2 border-t pt-4">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Payment attempts</span>
            <span className="font-semibold tabular-nums">{payments.totalAttempts}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {payments.byMethod.map((method) => (
              <span
                key={method.method}
                className="rounded-md bg-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground"
              >
                {method.method}: {method.paidOrderCount} paid
              </span>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
