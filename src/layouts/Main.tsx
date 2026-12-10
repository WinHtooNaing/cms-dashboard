import { useLocation } from "react-router-dom"
import { AppSidebar } from "../components/navbar/app-sidebar"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "../components/ui/sidebar"
import { Outlet } from "react-router-dom"
import { navigationGroups } from "@/config/navigation"

function getPageContext(pathname: string) {
  const entries = navigationGroups.flatMap((group) =>
    group.items.flatMap((item) =>
      item.items?.length
        ? item.items.map((subItem) => ({
            section: group.title,
            title: item.items?.length === 1 ? item.title : subItem.title,
            url: subItem.url,
          }))
        : [{ section: group.title, title: item.title, url: item.url }]
    )
  )

  const exactMatch = entries.find((entry) => entry.url === pathname)
  const nestedMatch = entries
    .filter((entry) => pathname.startsWith(`${entry.url}/`))
    .sort((a, b) => b.url.length - a.url.length)[0]
  const match = exactMatch ?? nestedMatch

  if (match) {
    return match
  }

  return {
    section: "Workspace",
    title: pathname === "/profile" ? "Profile" : "Dashboard",
    url: pathname,
  }
}

export default function Main() {
  const { pathname } = useLocation()
  const pageContext = getPageContext(pathname)

  return (
    <SidebarProvider>
      <AppSidebar />

      <SidebarInset className="min-w-0 flex-1 bg-muted/25">
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-border/70 bg-background/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <SidebarTrigger className="md:hidden" />
          <div className="flex min-w-0 items-center gap-2 text-sm">
            <span className="hidden text-muted-foreground sm:inline">
              {pageContext.section}
            </span>
            <span className="hidden text-border sm:inline">/</span>
            <span className="truncate font-semibold text-foreground">
              {pageContext.title}
            </span>
          </div>
        </header>

        <div className="mx-auto w-full min-w-0 max-w-[1600px] flex-1 px-4 py-6 sm:px-6 lg:px-8 xl:px-10">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
