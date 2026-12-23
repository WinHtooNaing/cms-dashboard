import { useState } from "react"
import { ArrowDownRight, ArrowUpRight } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { DashboardSales } from "@/types/dashboard"
import { formatDashboardAmount, formatDashboardDate } from "./overview-format"

export function SalesPerformanceCard({ sales }: { sales: DashboardSales }) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const change = Number(sales.previousPeriod.revenueChangeAmount)
  const positive = change >= 0
  const values = sales.series.map((point) => Math.max(0, Number(point.revenue)))
  const max = Math.max(...values, 1)
  const points = values.map((value, i) => [
    values.length === 1 ? 300 : (i / (values.length - 1)) * 600,
    148 - (value / max) * 132,
  ])
  const line = points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(2)},${y.toFixed(2)}`).join(" ")
  const area = points.length > 1 ? `${line} L600,160 L0,160 Z` : ""

  const activePoint = hoveredIndex !== null ? sales.series[hoveredIndex] : null
  const activeCoord = hoveredIndex !== null ? points[hoveredIndex] : null

  return (
    <Card className="min-w-0 gap-0 rounded-2xl border border-border py-0 shadow-sm shadow-slate-950/5 ring-0">
      <CardHeader className="border-b border-border/70 px-5 py-5 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base font-semibold">Sales performance</CardTitle>
            <p className="text-sm text-muted-foreground">Paid revenue for the selected period</p>
          </div>
          {activePoint && (
            <div className="rounded-lg border border-border bg-muted/50 px-3 py-1.5 text-right text-xs">
              <p className="font-semibold text-foreground tabular-nums">
                {formatDashboardAmount(activePoint.revenue)} Ks
              </p>
              <p className="text-[11px] text-muted-foreground">
                {formatDashboardDate(activePoint.bucket)} · {activePoint.paidOrders} paid orders
              </p>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="px-5 py-5 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-muted-foreground">Total revenue</p>
            <p className="mt-1 text-3xl font-bold tracking-[-0.045em] tabular-nums">
              {formatDashboardAmount(sales.summary.totalRevenue)}{" "}
              <span className="text-base font-medium text-muted-foreground">Ks</span>
            </p>
          </div>
          <div className="pb-1 text-xs text-muted-foreground">
            <span
              className={`mr-2 inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold ${
                positive
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                  : "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
              }`}
            >
              {positive ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}
              {positive ? "+" : ""}
              {sales.previousPeriod.revenueChangePercent}%
            </span>
            vs. previous period
          </div>
        </div>
        {points.length > 0 ? (
          <div className="mt-6" onMouseLeave={() => setHoveredIndex(null)}>
            <svg
              viewBox="0 0 600 160"
              preserveAspectRatio="none"
              className="h-44 w-full overflow-visible"
              role="img"
              aria-label="Daily paid revenue chart"
            >
              <defs>
                <linearGradient id="revenue-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--primary)" stopOpacity=".24" />
                  <stop offset="100%" stopColor="var(--primary)" stopOpacity=".015" />
                </linearGradient>
              </defs>
              {[16, 52, 88, 124, 160].map((y) => (
                <line
                  key={y}
                  x1="0"
                  x2="600"
                  y1={y}
                  y2={y}
                  stroke="currentColor"
                  className="text-border"
                  strokeDasharray="3 4"
                />
              ))}
              {area && <path d={area} fill="url(#revenue-fill)" />}
              <path
                d={line}
                fill="none"
                stroke="var(--primary)"
                strokeWidth="2.5"
                strokeLinejoin="round"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
              {activeCoord && (
                <>
                  <line
                    x1={activeCoord[0]}
                    x2={activeCoord[0]}
                    y1={8}
                    y2={160}
                    stroke="var(--primary)"
                    strokeOpacity="0.4"
                    strokeDasharray="3 3"
                    vectorEffect="non-scaling-stroke"
                  />
                  <circle
                    cx={activeCoord[0]}
                    cy={activeCoord[1]}
                    r="5"
                    fill="var(--card)"
                    stroke="var(--primary)"
                    strokeWidth="2.5"
                    vectorEffect="non-scaling-stroke"
                  />
                </>
              )}
              {points.length === 1 && !activeCoord && (
                <circle cx={points[0][0]} cy={points[0][1]} r="4" fill="var(--primary)" />
              )}
              {points.map(([x], index) => {
                const sliceWidth = points.length > 1 ? 600 / points.length : 600
                const rectX = points.length > 1 ? Math.max(0, x - sliceWidth / 2) : 0
                return (
                  <rect
                    key={sales.series[index]?.bucket ?? index}
                    x={rectX}
                    y={0}
                    width={sliceWidth}
                    height={160}
                    fill="transparent"
                    className="cursor-crosshair"
                    onMouseEnter={() => setHoveredIndex(index)}
                    onFocus={() => setHoveredIndex(index)}
                  />
                )
              })}
            </svg>
            <div className="mt-2 flex justify-between text-[11px] text-muted-foreground">
              <span>{formatDashboardDate(sales.series[0].bucket)}</span>
              {sales.series.length > 1 && (
                <span>{formatDashboardDate(sales.series[sales.series.length - 1].bucket)}</span>
              )}
            </div>
          </div>
        ) : (
          <p className="py-12 text-center text-sm text-muted-foreground">
            No sales recorded for this period.
          </p>
        )}
        <div className="mt-5 grid grid-cols-2 divide-x divide-border rounded-xl border border-border bg-muted/30">
          <div className="p-3.5">
            <p className="text-xs text-muted-foreground">Paid orders</p>
            <p className="mt-1 font-semibold tabular-nums">
              {sales.summary.paidOrderCount.toLocaleString()}
            </p>
          </div>
          <div className="p-3.5">
            <p className="text-xs text-muted-foreground">Average order</p>
            <p className="mt-1 font-semibold tabular-nums">
              {formatDashboardAmount(sales.summary.averageOrderValue)} Ks
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
