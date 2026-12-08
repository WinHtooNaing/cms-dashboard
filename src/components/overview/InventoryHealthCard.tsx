import { Boxes, CircleAlert, PackageCheck, PackageX } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function InventoryHealthCard() {
  return (
    <Card>
      <CardHeader className="space-y-1">
        <div className="flex items-center justify-between gap-3">
          <CardTitle className="text-base">Inventory health</CardTitle>
          <Badge variant="outline" className="gap-1.5 font-normal">
            <CircleAlert className="size-3.5 text-amber-600" />8 need attention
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
                1–5 units remaining
              </p>
            </div>
          </div>
          <span className="text-2xl font-semibold">4</span>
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
          <span className="text-2xl font-semibold">4</span>
        </div>
        <div className="flex items-center justify-between border-t pt-4 text-sm">
          <span className="flex items-center gap-2 text-muted-foreground">
            <Boxes className="size-4" />
            Active products
          </span>
          <span className="font-semibold">41 / 44</span>
        </div>
      </CardContent>
    </Card>
  )
}
