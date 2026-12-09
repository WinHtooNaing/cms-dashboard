export function formatDashboardAmount(value: string | number): string {
  const amount = Number(value)

  if (!Number.isFinite(amount)) {
    return String(value)
  }

  return amount.toLocaleString("en-US", {
    maximumFractionDigits: 2,
  })
}

export function formatDashboardDate(value: string): string {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date)
}

export function getCurrentUtcMonthRange(now = new Date()) {
  const year = now.getUTCFullYear()
  const month = now.getUTCMonth()
  const monthStart = new Date(Date.UTC(year, month, 1))

  const toDateOnly = (date: Date) => date.toISOString().slice(0, 10)

  return {
    startDate: toDateOnly(monthStart),
    endDate: toDateOnly(now),
  }
}
