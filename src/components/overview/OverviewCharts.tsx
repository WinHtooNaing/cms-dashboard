import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

import {
  categoryData,
  orderStatusCircumference,
  orderStatusMix,
  orderStatusSegments,
  totalRecentOrders,
} from "./overview-data"

function RecentOrderStatusChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Recent order status</CardTitle>
        <p className="text-sm text-muted-foreground">
          Status breakdown for the latest 6 orders.
        </p>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center gap-6 sm:flex-row xl:flex-col 2xl:flex-row">
          <div
            className="relative size-40 shrink-0"
            role="img"
            aria-label="Donut chart showing status breakdown for six recent orders"
          >
            <svg
              viewBox="0 0 100 100"
              className="size-full -rotate-90"
              aria-hidden="true"
            >
              <circle
                cx="50"
                cy="50"
                r="42"
                fill="none"
                stroke="currentColor"
                strokeWidth="12"
                className="text-muted"
              />
              {orderStatusSegments.map((item) => (
                <circle
                  key={item.status}
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke={item.color}
                  strokeWidth="12"
                  strokeDasharray={`${item.segmentLength} ${orderStatusCircumference}`}
                  strokeDashoffset={-item.segmentOffset}
                />
              ))}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-semibold">
                {totalRecentOrders}
              </span>
              <span className="text-[11px] text-muted-foreground">orders</span>
            </div>
          </div>

          <div className="grid w-full grid-cols-2 gap-x-20 gap-y-3 px-6 text-xs">
            {orderStatusMix.map((item) => (
              <div
                key={item.status}
                className="flex items-center justify-between gap-2"
              >
                <span className="flex min-w-0 items-center gap-2 text-muted-foreground">
                  <span
                    className="size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="truncate">{item.status}</span>
                </span>
                <span className="font-semibold text-foreground">
                  {item.count}
                </span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
function ProductsByCategoryChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Products by category</CardTitle>
        <p className="text-sm text-muted-foreground">
          Product distribution across all 15 categories.
        </p>
      </CardHeader>
      <CardContent>
        <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
          {categoryData.map((category) => (
            <div key={category.name} className="space-y-1.5">
              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="truncate text-muted-foreground">
                  {category.name}
                </span>
                <span className="shrink-0 font-semibold">{category.count}</span>
              </div>
              <div
                className="h-1.5 overflow-hidden rounded-full bg-muted"
                role="img"
                aria-label={`${category.name}: ${category.count} products`}
              >
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${(category.count / 4) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
export function OverviewCharts() {
  return (
    <section
      aria-label="Store analytics charts"
      className="grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(300px,1fr)] xl:gap-x-8"
    >
      <RecentOrderStatusChart />
      <ProductsByCategoryChart />
    </section>
  )
}
