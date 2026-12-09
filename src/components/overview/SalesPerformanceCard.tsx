import { ArrowUpRight, CreditCard } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

import { revenueHighlights } from "./overview-data"

export function SalesPerformanceCard() {
  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
        <div>
          <CardTitle className="text-base">Sales performance</CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">
            Paid sales for November, compared with the previous period.
          </p>
        </div>
        <div className="hidden rounded-lg bg-muted/70 p-2 text-muted-foreground sm:block">
          <CreditCard className="size-4" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-5 rounded-xl border bg-muted/20 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <p className="text-sm text-muted-foreground">Revenue this period</p>
            <p className="mt-1 text-3xl font-semibold tracking-tight">
              365,000{" "}
              <span className="text-base font-medium text-muted-foreground">
                Ks
              </span>
            </p>
            <div className="mt-2 flex items-center gap-1.5 text-xs">
              <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
                <ArrowUpRight className="size-3.5" />
                +365,000 Ks
              </span>
              <span className="text-muted-foreground">
                vs. 0 Ks previous period
              </span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:min-w-56">
            <div className="rounded-lg border bg-background p-3">
              <p className="text-xs text-muted-foreground">Paid orders</p>
              <p className="mt-1 text-lg font-semibold">1</p>
            </div>
            <div className="rounded-lg border bg-background p-3">
              <p className="text-xs text-muted-foreground">Average order</p>
              <p className="mt-1 text-lg font-semibold">365,000 Ks</p>
            </div>
          </div>
        </div>

        <div className="mt-5 grid divide-y rounded-xl border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {revenueHighlights.map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between gap-3 px-4 py-3.5 sm:block"
            >
              <div>
                <p className="text-xs text-muted-foreground">{item.label}</p>
                <p className="mt-1 text-sm font-semibold">{item.amount} Ks</p>
              </div>
              <p className="text-right text-[11px] text-muted-foreground sm:mt-1 sm:text-left">
                {item.note}
              </p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
