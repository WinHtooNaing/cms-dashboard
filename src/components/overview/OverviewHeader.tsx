import { useMemo, useState, type FormEvent } from "react"
import { cn } from "cn"
import { CalendarDays } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface OverviewHeaderProps {
  startDate: string
  endDate: string
  isFetching: boolean
  onApplyRange: (range: { startDate: string; endDate: string }) => void
}

function toUtcDateOnly(date: Date) {
  return date.toISOString().slice(0, 10)
}

function buildPresets() {
  const now = new Date()
  const today = toUtcDateOnly(now)
  const shiftDays = (days: number) => {
    const d = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - days)
    )
    return toUtcDateOnly(d)
  }
  const monthStart = toUtcDateOnly(
    new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1))
  )

  return [
    { label: "Today", startDate: today, endDate: today },
    { label: "7D", startDate: shiftDays(6), endDate: today },
    { label: "This month", startDate: monthStart, endDate: today },
    { label: "30D", startDate: shiftDays(29), endDate: today },
    { label: "90D", startDate: shiftDays(89), endDate: today },
  ]
}

export function OverviewHeader({
  startDate,
  endDate,
  isFetching,
  onApplyRange,
}: OverviewHeaderProps) {
  const [start, setStart] = useState(startDate)
  const [end, setEnd] = useState(endDate)

  const presets = useMemo(() => buildPresets(), [])
  const invalid = !start || !end || start > end

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!invalid) onApplyRange({ startDate: start, endDate: end })
  }

  function applyPreset(preset: { startDate: string; endDate: string }) {
    setStart(preset.startDate)
    setEnd(preset.endDate)
    onApplyRange(preset)
  }

  return (
    <section className="flex flex-col gap-5">
      <div>
        <p className="mb-1.5 text-[11px] font-bold tracking-[0.16em] text-primary uppercase">
          Commerce & storefront analytics
        </p>
        <h1 className="text-[1.85rem] leading-tight font-bold tracking-[-0.04em] text-foreground sm:text-[2rem]">
          Dashboard overview
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Monitor store revenue, order fulfillment, stock health, and storefront
          content in one place.
        </p>
      </div>

      <div className="grid w-full gap-4 rounded-xl border border-border bg-card p-4 shadow-sm sm:p-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-0">
        <div className="flex flex-col items-start gap-3">
          <div>
            <p className="text-sm font-semibold text-foreground">
              Quick ranges
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Choose a preset to update the dashboard.
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Quick date range presets"
          >
            {presets.map((preset) => {
              const isActive =
                startDate === preset.startDate && endDate === preset.endDate
              return (
                <button
                  key={preset.label}
                  type="button"
                  disabled={isFetching}
                  onClick={() =>
                    applyPreset({
                      startDate: preset.startDate,
                      endDate: preset.endDate,
                    })
                  }
                  className={cn(
                    "rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors disabled:opacity-50",
                    isActive
                      ? "border-primary/30 bg-accent text-accent-foreground"
                      : "border-border bg-card text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  )}
                >
                  {preset.label}
                </button>
              )
            })}
          </div>
        </div>

        <form
          onSubmit={submit}
          className="flex flex-wrap items-end gap-2.5 border-t border-border pt-4 lg:ml-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-5"
        >
          <div className="flex w-full items-center gap-3">
            <div className="rounded-lg bg-accent p-2 text-accent-foreground">
              <CalendarDays className="size-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                Custom range
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Set exact start and end dates.
              </p>
            </div>
          </div>
          <label className="grid gap-1 text-[11px] font-semibold text-muted-foreground">
            From
            <Input
              type="date"
              required
              max={end || undefined}
              value={start}
              onChange={(e) => setStart(e.target.value)}
              className="h-9 w-37.5 bg-background text-xs"
            />
          </label>
          <label className="grid gap-1 text-[11px] font-semibold text-muted-foreground">
            To
            <Input
              type="date"
              required
              min={start || undefined}
              value={end}
              onChange={(e) => setEnd(e.target.value)}
              className="h-9 w-37.5 bg-background text-xs"
            />
          </label>
          <Button
            type="submit"
            size="sm"
            disabled={invalid || isFetching}
            className="h-9 px-4"
          >
            {isFetching ? "Loading..." : "Apply"}
          </Button>
          {invalid && (
            <p className="w-full text-xs text-destructive">
              Select a valid date range.
            </p>
          )}
        </form>
      </div>
    </section>
  )
}
