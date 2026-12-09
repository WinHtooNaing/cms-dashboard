import { CalendarDays } from "lucide-react"

import { Button } from "@/components/ui/button"

export function OverviewHeader() {
  return (
    <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <div className="mb-2 flex items-center gap-2 text-xs font-medium text-muted-foreground">
          <span className="size-2 rounded-full bg-emerald-500" />
          STORE PERFORMANCE
        </div>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Dashboard overview
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          A clear view of your store, orders, and inventory.
        </p>
      </div>

      <Button variant="outline" className="w-fit gap-2">
        <CalendarDays className="size-4 text-muted-foreground" />
        Sales: Nov 1 – Nov 30, 2026
      </Button>
    </section>
  )
}
