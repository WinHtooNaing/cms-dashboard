import { useState } from "react"
import { LoaderCircle, RefreshCw } from "lucide-react"

import { InventoryHealthCard } from "@/components/overview/InventoryHealthCard"
import { OverviewCharts } from "@/components/overview/OverviewCharts"
import { OverviewHeader } from "@/components/overview/OverviewHeader"
import { OverviewMetricCards } from "@/components/overview/OverviewMetricCards"
import { RecentOrdersTable } from "@/components/overview/RecentOrdersTable"
import { SalesPerformanceCard } from "@/components/overview/SalesPerformanceCard"
import { StoreHighlightsCard } from "@/components/overview/StoreHighlightsCard"
import { getCurrentUtcMonthRange } from "@/components/overview/overview-format"
import { useOverviewAnalytics } from "@/components/overview/useOverviewAnalytics"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

function Overview() {
  const [dateRange, setDateRange] = useState(() => getCurrentUtcMonthRange())
  const { data, isPending, isFetching, isError, error, refetch } =
    useOverviewAnalytics(dateRange)

  return (
    <div className="space-y-6 pb-10">
      <OverviewHeader
        startDate={dateRange.startDate}
        endDate={dateRange.endDate}
        isFetching={isFetching}
        onApplyRange={setDateRange}
      />

      {isPending && (
        <Card className="rounded-xl border-border/70 shadow-sm shadow-slate-950/[0.025]">
          <CardContent className="flex min-h-56 items-center justify-center gap-3 text-sm text-muted-foreground">
            <LoaderCircle className="size-5 animate-spin text-primary" />
            Loading dashboard analytics…
          </CardContent>
        </Card>
      )}

      {isError && (
        <Card className="rounded-xl border-border/70 shadow-sm shadow-slate-950/[0.025]">
          <CardContent className="flex min-h-56 flex-col items-center justify-center gap-3 text-center">
            <p className="font-medium">Couldn’t load dashboard analytics</p>
            <p className="max-w-xl text-sm text-muted-foreground">
              {error instanceof Error
                ? error.message
                : "An unexpected error occurred while loading dashboard data."}
            </p>
            <Button
              variant="outline"
              onClick={() => void refetch()}
              disabled={isFetching}
            >
              <RefreshCw
                className={`size-4 ${isFetching ? "animate-spin" : ""}`}
              />
              Retry
            </Button>
          </CardContent>
        </Card>
      )}

      {data && (
        <>
          <OverviewMetricCards
            overview={data.overview}
            customers={data.customers}
            products={data.products}
          />
          <OverviewCharts orders={data.orders} products={data.products} />
          <section className="grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(300px,1fr)]">
            <SalesPerformanceCard sales={data.sales} />
            <InventoryHealthCard
              overview={data.overview}
              products={data.products}
            />
          </section>
          <section className="grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(300px,1fr)]">
            <StoreHighlightsCard
              overview={data.overview}
              customers={data.customers}
              payments={data.payments}
            />
            <RecentOrdersTable data={data.recentOrders} />
          </section>
          <p className="text-right text-[11px] text-muted-foreground">
            Analytics updated {new Date().toLocaleString()}
          </p>
        </>
      )}
    </div>
  )
}

export default Overview
