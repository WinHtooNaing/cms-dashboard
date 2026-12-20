import { useEffect, useMemo, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import {
  ArrowRight,
  Moon,
  Search,
  Sun,
  UserRound,
  type LucideIcon,
} from "lucide-react"
import { cn } from "cn"

import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { useTheme } from "@/components/theme-provider"
import { navigationGroups } from "@/config/navigation"
import { usePermissions } from "@/hooks/usePermissions"

type PaletteEntry = {
  id: string
  group: string
  title: string
  subtitle?: string
  icon: LucideIcon
  keywords: string
  action: () => void
}

interface CommandPaletteProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const navigate = useNavigate()
  const { hasPermission } = usePermissions()
  const { theme, setTheme } = useTheme()
  const [query, setQuery] = useState("")
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      setQuery("")
      setActiveIndex(0)
    }
    onOpenChange(nextOpen)
  }

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        if (!open) {
          setQuery("")
          setActiveIndex(0)
        }
        onOpenChange(!open)
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [open, onOpenChange])

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => inputRef.current?.focus())
    }
  }, [open])

  const entries = useMemo<PaletteEntry[]>(() => {
    const navEntries: PaletteEntry[] = []

    for (const group of navigationGroups) {
      for (const item of group.items) {
        if (item.permission && !hasPermission(item.permission)) continue
        const Icon = item.icon ?? ArrowRight

        if (item.items?.length) {
          for (const child of item.items) {
            if (child.permission && !hasPermission(child.permission)) continue
            const isSingle = item.items.length === 1
            navEntries.push({
              id: `nav:${child.url}`,
              group: group.title,
              title: isSingle ? item.title : `${item.title} / ${child.title}`,
              subtitle: child.url,
              icon: Icon,
              keywords: `${group.title} ${item.title} ${child.title} ${child.url}`.toLowerCase(),
              action: () => {
                navigate(child.url)
                onOpenChange(false)
              },
            })
          }
        } else {
          navEntries.push({
            id: `nav:${item.url}`,
            group: group.title,
            title: item.title,
            subtitle: item.url,
            icon: Icon,
            keywords: `${group.title} ${item.title} ${item.url}`.toLowerCase(),
            action: () => {
              navigate(item.url)
              onOpenChange(false)
            },
          })
        }
      }
    }

    const actionEntries: PaletteEntry[] = [
      {
        id: "action:profile",
        group: "Quick Actions",
        title: "Account Profile",
        subtitle: "View profile details & password settings",
        icon: UserRound,
        keywords: "profile account password user settings",
        action: () => {
          navigate("/profile")
          onOpenChange(false)
        },
      },
      {
        id: "action:theme",
        group: "Quick Actions",
        title: theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode",
        subtitle: "Toggle workspace appearance",
        icon: theme === "dark" ? Sun : Moon,
        keywords: "theme dark light mode appearance color",
        action: () => {
          setTheme(theme === "dark" ? "light" : "dark")
          onOpenChange(false)
        },
      },
    ]

    return [...navEntries, ...actionEntries]
  }, [hasPermission, navigate, onOpenChange, setTheme, theme])

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) return entries
    return entries.filter((entry) => entry.keywords.includes(normalized))
  }, [entries, query])

  const clampedActiveIndex =
    filtered.length === 0 ? 0 : Math.min(activeIndex, filtered.length - 1)

  const grouped = useMemo(() => {
    const map = new Map<string, PaletteEntry[]>()
    for (const item of filtered) {
      const list = map.get(item.group) ?? []
      list.push(item)
      map.set(item.group, list)
    }
    return Array.from(map.entries())
  }, [filtered])

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (filtered.length === 0) return

    if (event.key === "ArrowDown") {
      event.preventDefault()
      setActiveIndex((prev) => (prev + 1) % filtered.length)
    } else if (event.key === "ArrowUp") {
      event.preventDefault()
      setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length)
    } else if (event.key === "Enter") {
      event.preventDefault()
      filtered[clampedActiveIndex]?.action()
    }
  }

  let runningIndex = -1

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="gap-0 overflow-hidden p-0 sm:max-w-xl"
      >
        <div className="flex items-center gap-3 border-b border-border px-4 py-3">
          <Search className="size-4 shrink-0 text-muted-foreground" />
          <Input
            ref={inputRef}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setActiveIndex(0)
            }}
            onKeyDown={handleKeyDown}
            placeholder="Jump to a page or quick action..."
            aria-label="Search workspace navigation and actions"
            className="h-8 border-0 bg-transparent px-0 text-sm shadow-none focus-visible:ring-0"
          />
          <kbd className="hidden rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground sm:inline-block">
            ESC
          </kbd>
        </div>

        <div className="max-h-[360px] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-sm text-muted-foreground">
              No matching pages or actions found.
            </div>
          ) : (
            <div className="space-y-3">
              {grouped.map(([groupTitle, items]) => (
                <div key={groupTitle}>
                  <p className="px-2.5 py-1 text-[10px] font-bold tracking-[0.12em] text-muted-foreground uppercase">
                    {groupTitle}
                  </p>
                  <div className="space-y-0.5">
                    {items.map((item) => {
                      runningIndex += 1
                      const currentIndex = runningIndex
                      const isActive = currentIndex === clampedActiveIndex
                      const Icon = item.icon

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onMouseEnter={() => setActiveIndex(currentIndex)}
                          onClick={item.action}
                          className={cn(
                            "flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left text-sm transition-colors",
                            isActive
                              ? "bg-accent text-accent-foreground"
                              : "text-foreground hover:bg-muted/60"
                          )}
                        >
                          <span
                            className={cn(
                              "flex size-8 shrink-0 items-center justify-center rounded-lg border border-border/70",
                              isActive
                                ? "border-primary/20 bg-primary/10 text-primary"
                                : "bg-muted/50 text-muted-foreground"
                            )}
                          >
                            <Icon className="size-4" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate font-medium">
                              {item.title}
                            </span>
                            {item.subtitle && (
                              <span className="block truncate text-xs text-muted-foreground">
                                {item.subtitle}
                              </span>
                            )}
                          </span>
                          <ArrowRight
                            className={cn(
                              "size-3.5 shrink-0 transition-opacity",
                              isActive ? "opacity-80" : "opacity-0"
                            )}
                          />
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-border bg-muted/30 px-4 py-2 text-[11px] text-muted-foreground">
          <span>Use ↑↓ to navigate, Enter to open</span>
          <span className="hidden sm:inline">Shortcut: Ctrl+K / ⌘K</span>
        </div>
      </DialogContent>
    </Dialog>
  )
}
