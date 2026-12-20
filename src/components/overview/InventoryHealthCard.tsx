import { ArrowUpRight, Boxes, PackageMinus, PackageX } from "lucide-react"
import { Link } from "react-router-dom"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { DashboardOverview, DashboardProducts } from "@/types/dashboard"

interface InventoryHealthCardProps {
  overview: DashboardOverview
  products: DashboardProducts
}

export function InventoryHealthCard({ overview, products }: InventoryHealthCardProps) {
  const { totalProducts, activeProducts, lowStockProducts, outOfStockProducts, lowStockThreshold } = products.summary
  const alerts = lowStockProducts + outOfStockProducts
  const healthyProducts = Math.max(0, totalProducts - alerts)
  const safeTotal = Math.max(totalProducts, 1)
  const healthyPct = (healthyProducts / safeTotal) * 100
  const lowPct = (lowStockProducts / safeTotal) * 100
  const outPct = (outOfStockProducts / safeTotal) * 100

  return (
    <Card className="gap-0 rounded-2xl border border-border py-0 shadow-sm shadow-slate-950/5 ring-0">
      <CardHeader className="flex flex-row items-start justify-between gap-2 border-b border-border/70 px-5 py-5 sm:px-6">
        <div>
          <CardTitle className="text-base font-semibold">Inventory health</CardTitle>
          <p className="text-sm text-muted-foreground">Stock levels in your catalog</p>
        </div>
        <Link
          to="/products"
          className={buttonVariants({ variant: "ghost", size: "sm", className: "shrink-0 gap-1" })}
        >
          Catalog
          <ArrowUpRight className="size-3.5" />
        </Link>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-5 px-5 py-5 sm:px-6">
        <div>
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-xs font-medium text-muted-foreground">Products needing attention</p>
            <span className="text-xs font-medium text-muted-foreground tabular-nums">
              {healthyProducts} healthy
            </span>
          </div>
          <p className="mt-1 text-3xl font-bold tracking-tight tabular-nums">{alerts.toLocaleString()}</p>
          <div
            className="mt-3 flex h-2 w-full overflow-hidden rounded-full bg-muted"
            role="img"
            aria-label={`${healthyProducts} healthy, ${lowStockProducts} low stock, ${outOfStockProducts} out of stock`}
          >
            <div className="bg-emerald-500 transition-[width]" style={{ width: `${healthyPct}%` }} />
            <div className="bg-amber-500 transition-[width]" style={{ width: `${lowPct}%` }} />
            <div className="bg-rose-500 transition-[width]" style={{ width: `${outPct}%` }} />
          </div>
        </div>
        <div className="space-y-3">
          {[
            {
              label: "Low stock",
              detail: `1–${lowStockThreshold} units`,
              count: lowStockProducts,
              icon: PackageMinus,
              tone: "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
            },
            {
              label: "Out of stock",
              detail: "0 units remaining",
              count: outOfStockProducts,
              icon: PackageX,
              tone: "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300",
            },
          ].map((item) => (
            <Link
              key={item.label}
              to="/products"
              className="flex items-center gap-3 rounded-xl border border-border p-3 transition-colors hover:bg-muted/40"
            >
              <span className={`rounded-lg p-2 ${item.tone}`}>
                <item.icon className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{item.label}</p>
                <p className="text-xs text-muted-foreground">{item.detail}</p>
              </div>
              <span className="text-lg font-bold tabular-nums">{item.count}</span>
            </Link>
          ))}
        </div>
        <div className="mt-auto space-y-3 border-t border-border pt-4 text-sm">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-muted-foreground">
              <Boxes className="size-4" /> Active products
            </span>
            <span className="font-semibold tabular-nums">
              {activeProducts} / {totalProducts}
            </span>
          </div>
          <div className="flex justify-between">
            <Link to="/order?status=PENDING" className="text-muted-foreground hover:text-foreground hover:underline">
              Pending orders
            </Link>
            <span className="font-semibold tabular-nums">{overview.pendingOrders}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
