import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { DashboardOrders, DashboardProducts } from "@/types/dashboard"

import { orderStatusColors } from "./overview-data"

interface OverviewChartsProps {
  orders: DashboardOrders
  products: DashboardProducts
}

function RecentOrderStatusChart({
  orders,
}: Pick<OverviewChartsProps, "orders">) {
  const totalOrders = orders.byStatus.reduce(
    (total, item) => total + item.count,
    0
  )
  const circumference = 2 * Math.PI * 42
  const statusSegments = orders.byStatus.map((item, index) => {
    const precedingCount = orders.byStatus
      .slice(0, index)
      .reduce((total, previousItem) => total + previousItem.count, 0)
    const segmentLength =
      totalOrders > 0 ? (item.count / totalOrders) * circumference : 0
    const segmentOffset =
      totalOrders > 0 ? (precedingCount / totalOrders) * circumference : 0

    return {
      ...item,
      color: orderStatusColors[item.status],
      segmentLength,
      segmentOffset,
    }
  })

  return (
    <Card className="rounded-2xl border border-border shadow-sm shadow-slate-950/5 ring-0">
      <CardHeader className="gap-1.5 pb-2">
        <CardTitle className="text-base font-semibold">Orders by status</CardTitle>
        <p className="text-sm text-muted-foreground">
          Orders by status for the selected date range.
        </p>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center gap-6 sm:flex-row xl:flex-col 2xl:flex-row">
          <div
            className="relative size-40 shrink-0"
            role="img"
            aria-label={`Donut chart showing status breakdown for ${totalOrders} orders`}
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
              {statusSegments.map((item) => (
                <circle
                  key={item.status}
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke={item.color}
                  strokeWidth="12"
                  strokeDasharray={`${item.segmentLength} ${circumference}`}
                  strokeDashoffset={-item.segmentOffset}
                />
              ))}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-semibold">{totalOrders}</span>
              <span className="text-[11px] text-muted-foreground">orders</span>
            </div>
          </div>

          <div className="grid w-full grid-cols-2 gap-x-8 gap-y-3 px-6 text-xs">
            {statusSegments.map((item) => (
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
function ProductsByCategoryChart({
  products,
}: Pick<OverviewChartsProps, "products">) {
  const maxProducts = Math.max(
    ...products.byCategory.map((category) => category.productCount),
    1
  )

  return (
    <Card className="rounded-2xl border border-border shadow-sm shadow-slate-950/5 ring-0">
      <CardHeader className="gap-1.5 pb-2">
        <CardTitle className="text-base font-semibold">Products by category</CardTitle>
        <p className="text-sm text-muted-foreground">
          Product distribution across {products.byCategory.length} categories.
        </p>
      </CardHeader>
      <CardContent>
        <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
          {products.byCategory.map((category) => (
            <div key={category.categoryId} className="space-y-1.5">
              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="truncate text-muted-foreground">
                  {category.categoryName}
                </span>
                <span className="shrink-0 font-semibold">
                  {category.productCount}
                </span>
              </div>
              <div
                className="h-2 overflow-hidden rounded-full bg-muted/80"
                role="img"
                aria-label={`${category.categoryName}: ${category.productCount} products`}
              >
                <div
                  className="h-full rounded-full bg-primary transition-[width] duration-500"
                  style={{
                    width: `${(category.productCount / maxProducts) * 100}%`,
                  }}
                />
              </div>
            </div>
          ))}
          {products.byCategory.length === 0 && (
            <p className="col-span-full py-8 text-center text-sm text-muted-foreground">
              No category analytics available for this period.
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
export function OverviewCharts({ orders, products }: OverviewChartsProps) {
  return (
    <section
      aria-label="Store analytics charts"
      className="grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(300px,1fr)] xl:gap-x-8"
    >
      <RecentOrderStatusChart orders={orders} />
      <ProductsByCategoryChart products={products} />
    </section>
  )
}
