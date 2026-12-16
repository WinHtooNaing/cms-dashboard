import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export function OverviewSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading dashboard analytics"
      aria-busy="true"
      className="space-y-4"
    >
      <span className="sr-only">Loading dashboard analytics…</span>

      <section
        aria-hidden="true"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {Array.from({ length: 4 }, (_, index) => (
          <Card
            key={index}
            className="rounded-xl border-border/70 shadow-sm shadow-slate-950/2.5"
          >
            <CardContent className="space-y-4 p-5">
              <div className="flex items-start justify-between">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="size-10 rounded-xl" />
              </div>
              <Skeleton className="h-8 w-32" />
              <Skeleton className="h-3 w-40 max-w-full" />
            </CardContent>
          </Card>
        ))}
      </section>

      <section
        aria-hidden="true"
        className="grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(300px,1fr)]"
      >
        <Card className="rounded-xl border-border/70 shadow-sm shadow-slate-950/2.5">
          <CardHeader className="space-y-2">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-4 w-64 max-w-full" />
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-6 pb-5 sm:flex-row">
            <Skeleton className="size-40 shrink-0 rounded-full" />
            <div className="grid w-full grid-cols-2 gap-4">
              {Array.from({ length: 6 }, (_, index) => (
                <Skeleton key={index} className="h-4 w-full max-w-24" />
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-xl border-border/70 shadow-sm shadow-slate-950/2.5">
          <CardHeader className="space-y-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-56 max-w-full" />
          </CardHeader>
          <CardContent className="space-y-5 pb-5">
            {Array.from({ length: 5 }, (_, index) => (
              <div key={index} className="space-y-2">
                <div className="flex justify-between gap-4">
                  <Skeleton className="h-3 w-28" />
                  <Skeleton className="h-3 w-8" />
                </div>
                <Skeleton className="h-2 w-full rounded-full" />
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <section
        aria-hidden="true"
        className="grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(300px,1fr)]"
      >
        <Card className="rounded-xl border-border/70 shadow-sm shadow-slate-950/2.5">
          <CardHeader className="space-y-2">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-4 w-72 max-w-full" />
          </CardHeader>
          <CardContent className="space-y-5 pb-5">
            <Skeleton className="h-28 w-full rounded-lg" />
            <div className="grid grid-cols-3 gap-3">
              {Array.from({ length: 3 }, (_, index) => (
                <Skeleton key={index} className="h-14 rounded-lg" />
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-xl border-border/70 shadow-sm shadow-slate-950/2.5">
          <CardHeader className="space-y-2">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-56 max-w-full" />
          </CardHeader>
          <CardContent className="space-y-4 pb-5">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Skeleton className="size-9 rounded-lg" />
                  <div className="space-y-2">
                    <Skeleton className="h-3 w-24" />
                    <Skeleton className="h-3 w-32 max-w-full" />
                  </div>
                </div>
                <Skeleton className="h-5 w-8" />
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <section
        aria-hidden="true"
        className="grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(300px,1fr)]"
      >
        <Card className="rounded-xl border-border/70 shadow-sm shadow-slate-950/2.5">
          <CardHeader className="space-y-2">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-64 max-w-full" />
          </CardHeader>
          <CardContent className="space-y-5 pb-5">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="flex items-center gap-3">
                <Skeleton className="size-9 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-36 max-w-full" />
                  <Skeleton className="h-3 w-full max-w-64" />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="rounded-xl border-border/70 shadow-sm shadow-slate-950/2.5">
          <CardHeader className="space-y-2">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-56 max-w-full" />
          </CardHeader>
          <CardContent className="space-y-4 pb-5">
            {Array.from({ length: 5 }, (_, index) => (
              <div key={index} className="flex items-center gap-3">
                <Skeleton className="size-8 shrink-0 rounded-full" />
                <Skeleton className="h-4 flex-1" />
                <Skeleton className="h-4 w-16" />
              </div>
            ))}
          </CardContent>
        </Card>
      </section>
    </div>
  )
}
