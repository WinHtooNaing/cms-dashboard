import { InventoryHealthCard } from "@/components/overview/InventoryHealthCard"
import { OverviewCharts } from "@/components/overview/OverviewCharts"
import { OverviewHeader } from "@/components/overview/OverviewHeader"
import { OverviewMetricCards } from "@/components/overview/OverviewMetricCards"
import { RecentOrdersTable } from "@/components/overview/RecentOrdersTable"
import { SalesPerformanceCard } from "@/components/overview/SalesPerformanceCard"
import { StoreHighlightsCard } from "@/components/overview/StoreHighlightsCard"

function Overview() {
  return (
    <div className="space-y-6 pb-8">
      <OverviewHeader />
      <OverviewMetricCards />
      <OverviewCharts />
      <section className="grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(300px,1fr)]">
        <SalesPerformanceCard />
        <InventoryHealthCard />
      </section>
      <section className="grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(300px,1fr)]">
        <StoreHighlightsCard />
        <RecentOrdersTable />
      </section>

      <p className="text-right text-xs text-muted-foreground">
        Sample analytics · Updated Dec 8, 2026
      </p>
    </div>
  )
}

export default Overview
