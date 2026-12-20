import { useState } from "react"
import { Outlet, useLocation, Link } from "react-router-dom"
import { ChevronRight, Search } from "lucide-react"
import { AppSidebar } from "@/components/navbar/app-sidebar"
import { CommandPalette } from "@/components/navbar/CommandPalette"
import { ThemeToggle } from "@/components/navbar/ThemeToggle"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { navigationGroups } from "@/config/navigation"
import { useCurrentUser } from "@/hooks/useCurrentUser"

function getPageContext(pathname: string) {
  const entries = navigationGroups.flatMap((group) =>
    group.items.flatMap((item) =>
      item.items?.length
        ? item.items.map((child) => ({
            section: group.title,
            sectionUrl:
              group.items[0]?.items?.[0]?.url ?? group.items[0]?.url ?? "/",
            parentTitle:
              item.items && item.items.length > 1 ? item.title : null,
            title: item.items?.length === 1 ? item.title : child.title,
            url: child.url,
          }))
        : [
            {
              section: group.title,
              sectionUrl: group.items[0]?.url ?? "/",
              parentTitle: null,
              title: item.title,
              url: item.url,
            },
          ]
    )
  )
  return (
    entries
      .filter(
        (entry) =>
          pathname === entry.url || pathname.startsWith(entry.url + "/")
      )
      .sort((a, b) => b.url.length - a.url.length)[0] ?? {
      section: "Workspace",
      sectionUrl: "/",
      parentTitle: null,
      title: pathname === "/profile" ? "Profile" : "Dashboard",
      url: pathname,
    }
  )
}

export default function Main() {
  const { pathname } = useLocation()
  const [commandOpen, setCommandOpen] = useState(false)
  const page = getPageContext(pathname)
  const { data } = useCurrentUser()
  const user = data?.user
  const initials = user?.name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase()

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="min-w-0 flex-1 bg-[#f5f7fb] dark:bg-background">
        <header className="sticky top-0 z-30 flex h-17 shrink-0 items-center gap-3 border-b border-border bg-card/90 px-4 backdrop-blur-md sm:px-6 lg:px-9">
          <nav
            aria-label="Breadcrumb"
            className="flex min-w-0 items-center gap-1.5 text-sm"
          >
            <Link
              to={page.sectionUrl}
              className="hidden truncate text-muted-foreground transition-colors hover:text-foreground sm:inline"
            >
              {page.section}
            </Link>
            {page.parentTitle && (
              <>
                <ChevronRight className="hidden size-3.5 shrink-0 text-muted-foreground/60 sm:block" />
                <span className="hidden truncate text-muted-foreground md:inline">
                  {page.parentTitle}
                </span>
              </>
            )}
            <ChevronRight className="hidden size-3.5 shrink-0 text-muted-foreground/60 sm:block" />
            <span className="truncate font-semibold text-foreground">
              {page.title}
            </span>
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-2.5">
            <Button
              type="button"
              variant="outline"
              onClick={() => setCommandOpen(true)}
              className="h-9 gap-2 rounded-lg border-border bg-muted/40 px-2.5 text-xs font-normal text-muted-foreground hover:bg-muted hover:text-foreground sm:w-56 sm:justify-between sm:px-3"
              aria-label="Open quick navigation search"
            >
              <span className="flex items-center gap-2 truncate">
                <Search className="size-3.5 shrink-0" />
                <span className="hidden truncate sm:inline">Quick jump...</span>
              </span>
              <kbd className="hidden rounded border border-border bg-card px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground sm:inline-block">
                ⌘K
              </kbd>
            </Button>

            <ThemeToggle />

            {user && (
              <Link
                to="/profile"
                aria-label="Open your profile"
                className="flex items-center gap-2.5 rounded-full border border-transparent p-0.5 pr-1 transition-colors hover:border-border hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-primary sm:pr-3"
              >
                <Avatar className="size-8 ring-2 ring-primary/15">
                  <AvatarFallback className="bg-accent text-xs font-semibold text-accent-foreground">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="hidden text-left leading-tight lg:block">
                  <p className="max-w-28 truncate text-xs font-semibold text-foreground">
                    {user.name}
                  </p>
                  <p className="text-[10px] font-medium text-muted-foreground">
                    {user.role}
                  </p>
                </div>
              </Link>
            )}
          </div>
        </header>
        <div className="mx-auto w-full max-w-[1600px] min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-9 lg:py-8">
          <Outlet />
        </div>
      </SidebarInset>
      <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
    </SidebarProvider>
  )
}
