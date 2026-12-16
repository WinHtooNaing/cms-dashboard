import { ArrowUpRight, CreditCard } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { DashboardSales } from "@/types/dashboard"

import { formatDashboardAmount, formatDashboardDate } from "./overview-format"

interface SalesPerformanceCardProps {
  sales: DashboardSales
}

export function SalesPerformanceCard({ sales }: SalesPerformanceCardProps) {
  const revenueChange = Number(sales.previousPeriod.revenueChangeAmount)
  const changeIsPositive = revenueChange >= 0
  const maximumRevenue = Math.max(
    ...sales.series.map((point) => Number(point.revenue)),
    0
  )

  return (
    <Card className="rounded-xl border-border/70 shadow-sm shadow-slate-950/[0.025]">
      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
        <div>
          <CardTitle className="text-[15px]">Sales performance</CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">
            Paid sales for the selected period, compared with the previous
            period.
          </p>
        </div>
        <div className="hidden rounded-lg bg-muted/70 p-2 text-muted-foreground sm:block">
          <CreditCard className="size-4" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-5 rounded-xl border border-border/70 bg-gradient-to-br from-primary/[0.055] via-background to-background p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <p className="text-sm text-muted-foreground">Revenue this period</p>
            <p className="mt-1 text-3xl font-semibold tracking-[-0.04em] tabular-nums">
              {formatDashboardAmount(sales.summary.totalRevenue)}{" "}
              <span className="text-base font-medium text-muted-foreground">
                Ks
              </span>
            </p>
            <div className="mt-2 flex items-center gap-1.5 text-xs">
              <span
                className={`inline-flex items-center gap-1 font-medium ${
                  changeIsPositive
                    ? "text-emerald-700 dark:text-emerald-400"
                    : "text-rose-700 dark:text-rose-400"
                }`}
              >
                <ArrowUpRight
                  className={`size-3.5 ${changeIsPositive ? "" : "rotate-90"}`}
                />
                {changeIsPositive ? "+" : ""}
                {formatDashboardAmount(revenueChange)} Ks
              </span>
              <span className="text-muted-foreground">
                {sales.previousPeriod.revenueChangePercent}% vs.{" "}
                {formatDashboardAmount(sales.previousPeriod.totalRevenue)} Ks
                previous
              </span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:min-w-56">
            <div className="rounded-lg border bg-background p-3">
              <p className="text-xs text-muted-foreground">Paid orders</p>
              <p className="mt-1 text-lg font-semibold">
                {sales.summary.paidOrderCount}
              </p>
            </div>
            <div className="rounded-lg border bg-background p-3">
              <p className="text-xs text-muted-foreground">Average order</p>
              <p className="mt-1 text-lg font-semibold">
                {formatDashboardAmount(sales.summary.averageOrderValue)} Ks
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 grid divide-y rounded-xl border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {[
            { label: "Today", amount: sales.highlights.dailyRevenue },
            { label: "This week", amount: sales.highlights.weeklyRevenue },
            { label: "This month", amount: sales.highlights.monthlyRevenue },
          ].map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between gap-3 px-4 py-3.5 sm:block"
            >
              <div>
                <p className="text-xs text-muted-foreground">{item.label}</p>
                <p className="mt-1 text-sm font-semibold">
                  {formatDashboardAmount(item.amount)} Ks
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5">
          <div className="mb-3 flex items-center justify-between text-[11px] font-medium text-muted-foreground">
            <span>Daily paid revenue</span>
            <span>{sales.series.length} data points</span>
          </div>
          {sales.series.length > 0 ? (
            <div className="relative flex h-28 items-end gap-1.5 overflow-hidden rounded-lg border-b border-border/70 bg-[linear-gradient(to_bottom,transparent_49.5%,var(--color-border)_50%,transparent_50.5%)] px-2 pt-2">
              {sales.series.map((point) => {
                const revenue = Number(point.revenue)
                const height =
                  maximumRevenue > 0 ? (revenue / maximumRevenue) * 100 : 0

                return (
                  <div
                    key={point.bucket}
                    className="group relative flex h-full min-w-1 flex-1 items-end"
                    title={`${formatDashboardDate(point.bucket)}: ${formatDashboardAmount(point.revenue)} Ks`}
                  >
                    <div
                      className="w-full rounded-t-sm bg-primary/65 transition-colors group-hover:bg-primary"
                      style={{
                        height: `${Math.max(height, revenue > 0 ? 6 : 0)}%`,
                      }}
                    />
                  </div>
                )
              })}
            </div>
          ) : (
            <p className="py-5 text-center text-xs text-muted-foreground">
              No sales recorded for this period.
            </p>
          )}
          {sales.series.length > 1 && (
            <div className="mt-2 flex justify-between text-[10px] text-muted-foreground">
              <span>{formatDashboardDate(sales.series[0].bucket)}</span>
              <span>
                {formatDashboardDate(
                  sales.series[sales.series.length - 1].bucket
                )}
              </span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
