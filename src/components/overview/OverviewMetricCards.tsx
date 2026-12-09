import { Card, CardContent } from "@/components/ui/card"

import { metrics } from "./overview-data"

export function OverviewMetricCards() {
  return (
    <section
      aria-label="Store metrics"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {metrics.map((metric) => {
        const Icon = metric.icon
        return (
          <Card key={metric.label} className="gap-0 py-0">
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    {metric.label}
                  </p>
                  <p className="mt-3 flex flex-wrap items-baseline gap-x-2">
                    <span className="text-2xl font-semibold tracking-tight">
                      {metric.value}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {metric.unit}
                    </span>
                  </p>
                </div>
                <div className={`rounded-xl p-2.5 ${metric.tone}`}>
                  <Icon className="size-5" />
                </div>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">
                {metric.detail}
              </p>
            </CardContent>
          </Card>
        )
      })}
    </section>
  )
}
