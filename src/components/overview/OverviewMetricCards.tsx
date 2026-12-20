import { ArrowUpRight } from "lucide-react"
import { Link } from "react-router-dom"
import { Card, CardContent } from "@/components/ui/card"
import type { DashboardCustomers, DashboardOverview, DashboardProducts } from "@/types/dashboard"
import { formatDashboardAmount } from "./overview-format"
import { metricIcons } from "./overview-data"

interface OverviewMetricCardsProps {
  overview: DashboardOverview
  customers: DashboardCustomers
  products: DashboardProducts
}

export function OverviewMetricCards({ overview, customers, products }: OverviewMetricCardsProps) {
  const metrics = [
    {
      ...metricIcons.revenue,
      value: formatDashboardAmount(overview.totalRevenue),
      suffix: "Ks",
      detail: "Paid, non-cancelled orders",
      to: "/order",
    },
    {
      ...metricIcons.orders,
      value: overview.totalOrders.toLocaleString(),
      suffix: "",
      detail: `${overview.pendingOrders.toLocaleString()} pending orders`,
      to: "/order",
    },
    {
      ...metricIcons.customers,
      value: customers.totalCustomers.toLocaleString(),
      suffix: "",
      detail: `${customers.newCustomersInRange.toLocaleString()} new this period`,
      to: null,
    },
    {
      ...metricIcons.products,
      value: products.summary.totalProducts.toLocaleString(),
      suffix: "",
      detail: `${products.summary.activeProducts.toLocaleString()} active · ${products.summary.inactiveProducts.toLocaleString()} inactive`,
      to: "/products",
    },
  ]
  return (
    <section aria-label="Store metrics" className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
      {metrics.map((metric) => {
        const Icon = metric.icon
        const cardInner = (
          <Card className="h-full gap-0 rounded-2xl border border-border py-0 shadow-sm shadow-slate-950/5 ring-0 transition-all hover:border-primary/25 hover:shadow-md">
            <CardContent className="p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-muted-foreground">{metric.label}</p>
                <span className={`rounded-xl p-2.5 ${metric.tone}`}>
                  <Icon className="size-5" />
                </span>
              </div>
              <p className="mt-2.5 text-[1.85rem] leading-tight font-bold tracking-[-0.04em] tabular-nums">
                {metric.value}{" "}
                {metric.suffix && (
                  <span className="text-sm font-medium tracking-normal text-muted-foreground">
                    {metric.suffix}
                  </span>
                )}
              </p>
              <div className="mt-3 flex items-center justify-between gap-2 text-xs text-muted-foreground">
                <span className="truncate">{metric.detail}</span>
                {metric.to && (
                  <ArrowUpRight className="size-3.5 shrink-0 opacity-0 transition-opacity group-hover/metric:opacity-100" />
                )}
              </div>
            </CardContent>
          </Card>
        )

        return metric.to ? (
          <Link key={metric.label} to={metric.to} className="group/metric block rounded-2xl focus-visible:outline-2 focus-visible:outline-primary">
            {cardInner}
          </Link>
        ) : (
          <div key={metric.label}>{cardInner}</div>
        )
      })}
    </section>
  )
}
