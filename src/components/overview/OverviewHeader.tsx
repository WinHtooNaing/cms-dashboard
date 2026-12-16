import { useState, type FormEvent } from "react"
import { CalendarDays, Store } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

import { formatDashboardDate } from "./overview-format"

interface OverviewHeaderProps {
  startDate: string
  endDate: string
  isFetching: boolean
  onApplyRange: (range: { startDate: string; endDate: string }) => void
}

export function OverviewHeader({
  startDate,
  endDate,
  isFetching,
  onApplyRange,
}: OverviewHeaderProps) {
  const [draftStartDate, setDraftStartDate] = useState(startDate)
  const [draftEndDate, setDraftEndDate] = useState(endDate)
  const isRangeInvalid =
    !draftStartDate || !draftEndDate || draftStartDate > draftEndDate
  const dateLabel = `${formatDashboardDate(startDate)} – ${formatDashboardDate(endDate)}`

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (isRangeInvalid) {
      return
    }

    onApplyRange({
      startDate: draftStartDate,
      endDate: draftEndDate,
    })
  }

  return (
    <section className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
      <div className="min-w-0">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-200/80 bg-emerald-50/80 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300">
          <Store className="size-3.5" />
          STORE PERFORMANCE
        </div>
        <h1 className="text-3xl font-semibold tracking-[-0.035em] sm:text-[2.1rem]">
          Dashboard overview
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          A clear view of your store, orders, and inventory.
        </p>
        <div className="mt-4 inline-flex items-center gap-2 rounded-lg border border-border/70 bg-background/80 px-3 py-2 text-xs text-muted-foreground shadow-sm shadow-slate-950/[0.02]">
          <CalendarDays className="size-3.5 text-primary" />
          <span>Reporting period</span>
          <span className="font-medium text-foreground">{dateLabel}</span>
          <span className="text-muted-foreground/70">UTC</span>
        </div>
      </div>

      <form
        className="flex flex-col gap-2 rounded-xl border border-border/70 bg-background p-3 shadow-sm shadow-slate-950/[0.03] sm:flex-row sm:items-end"
        onSubmit={handleSubmit}
      >
        <label className="grid gap-1.5 text-[11px] font-semibold text-muted-foreground">
          Start date
          <Input
            type="date"
            value={draftStartDate}
            max={draftEndDate || undefined}
            onChange={(event) => setDraftStartDate(event.target.value)}
            required
            className="h-9 w-full bg-background text-xs sm:w-40"
          />
        </label>
        <label className="grid gap-1.5 text-[11px] font-semibold text-muted-foreground">
          End date
          <Input
            type="date"
            value={draftEndDate}
            min={draftStartDate || undefined}
            onChange={(event) => setDraftEndDate(event.target.value)}
            required
            className="h-9 w-full bg-background text-xs sm:w-40"
          />
        </label>
        <Button
          type="submit"
          className="h-9 gap-2 px-3"
          disabled={isRangeInvalid || isFetching}
        >
          <CalendarDays className="size-4" />
          {isFetching ? "Loading…" : "Apply range"}
        </Button>
        {isRangeInvalid && (
          <p className="text-xs text-destructive sm:absolute sm:mt-16">
            Select a valid start and end date.
          </p>
        )}
        <span className="sr-only">
          Reports use inclusive UTC dates. Current applied range: {dateLabel}.
        </span>
      </form>
    </section>
  )
}
