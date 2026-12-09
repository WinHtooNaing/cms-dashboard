import { useState, type FormEvent } from "react"
import { CalendarDays } from "lucide-react"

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
    <section className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
      <div className="shrink-0">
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
        <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
          <CalendarDays className="size-3.5" />
          Report range: {dateLabel} (UTC)
        </p>
      </div>

      <form
        className="flex flex-col gap-2 sm:flex-row sm:items-end"
        onSubmit={handleSubmit}
      >
        <label className="grid gap-1 text-xs font-medium text-muted-foreground">
          Start date
          <Input
            type="date"
            value={draftStartDate}
            max={draftEndDate || undefined}
            onChange={(event) => setDraftStartDate(event.target.value)}
            required
            className="w-full sm:w-40"
          />
        </label>
        <label className="grid gap-1 text-xs font-medium text-muted-foreground">
          End date
          <Input
            type="date"
            value={draftEndDate}
            min={draftStartDate || undefined}
            onChange={(event) => setDraftEndDate(event.target.value)}
            required
            className="w-full sm:w-40"
          />
        </label>
        <Button
          type="submit"
          className="gap-2"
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
