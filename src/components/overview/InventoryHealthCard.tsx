import { Boxes, CircleAlert, PackageCheck, PackageX } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { DashboardOverview, DashboardProducts } from "@/types/dashboard"

interface InventoryHealthCardProps {
  overview: DashboardOverview
  products: DashboardProducts
}

export function InventoryHealthCard({
  overview,
  products,
}: InventoryHealthCardProps) {
  const stockAlerts =
    products.summary.lowStockProducts + products.summary.outOfStockProducts

  return (
    <Card className="rounded-xl border-border/70 shadow-sm shadow-slate-950/[0.025]">
      <CardHeader className="space-y-1">
        <div className="flex items-center justify-between gap-3">
          <CardTitle className="text-[15px]">Inventory health</CardTitle>
          <Badge variant="outline" className="gap-1.5 font-normal">
            <CircleAlert className="size-3.5 text-amber-600" />
            {stockAlerts} need attention
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          Stock levels across your product catalog.
        </p>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="flex items-center justify-between rounded-xl bg-amber-50/80 p-4 dark:bg-amber-950/30">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-amber-100 p-2 text-amber-700 dark:bg-amber-900/60 dark:text-amber-300">
              <PackageCheck className="size-4" />
            </div>
            <div>
              <p className="text-sm font-medium">Low stock</p>
              <p className="text-xs text-muted-foreground">
                1–{products.summary.lowStockThreshold} units remaining
              </p>
            </div>
          </div>
          <span className="text-2xl font-semibold">
            {products.summary.lowStockProducts}
          </span>
        </div>
        <div className="flex items-center justify-between rounded-xl bg-rose-50/80 p-4 dark:bg-rose-950/30">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-rose-100 p-2 text-rose-700 dark:bg-rose-900/60 dark:text-rose-300">
              <PackageX className="size-4" />
            </div>
            <div>
              <p className="text-sm font-medium">Out of stock</p>
              <p className="text-xs text-muted-foreground">
                Restock to resume sales
              </p>
            </div>
          </div>
          <span className="text-2xl font-semibold">
            {products.summary.outOfStockProducts}
          </span>
        </div>
        <div className="flex items-center justify-between border-t pt-4 text-sm">
          <span className="flex items-center gap-2 text-muted-foreground">
            <Boxes className="size-4" />
            Active products
          </span>
          <span className="font-semibold">
            {products.summary.activeProducts} / {products.summary.totalProducts}
          </span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Pending orders</span>
          <span className="font-semibold">{overview.pendingOrders}</span>
        </div>
      </CardContent>
    </Card>
  )
}
