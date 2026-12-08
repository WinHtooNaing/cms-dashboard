import { Check, CircleAlert, Clock3, UsersRound } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function StoreHighlightsCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">At a glance</CardTitle>
        <p className="text-sm text-muted-foreground">
          Helpful highlights from your store.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 rounded-lg bg-emerald-50 p-2 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
            <Check className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium">Revenue is coming in</p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
              6.595M Ks in paid revenue across 6 orders.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <span className="mt-0.5 rounded-lg bg-amber-50 p-2 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
            <CircleAlert className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium">8 products need restocking</p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
              4 are low in stock and 4 are out of stock.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <span className="mt-0.5 rounded-lg bg-sky-50 p-2 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300">
            <UsersRound className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium">Growing customer base</p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
              23 customers have registered with your store.
            </p>
          </div>
        </div>
        <div className="flex items-center justify-between border-t pt-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Clock3 className="size-3.5" />
            Pending orders
          </span>
          <span className="font-semibold text-foreground">0</span>
        </div>
      </CardContent>
    </Card>
  )
}
