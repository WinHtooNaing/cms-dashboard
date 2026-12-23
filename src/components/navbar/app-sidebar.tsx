import * as React from "react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar"

import { Logo } from "./logo"
import { NavMain } from "./nav-main"
import { NavUser } from "@/components/navbar/nav-user"

import { useCurrentUser } from "@/hooks/useCurrentUser"
import { usePermissions } from "@/hooks/usePermissions"
import { useLocation } from "react-router-dom"

import {
  navigationGroups,
  type NavigationGroup,
  type NavigationItem,
} from "@/config/navigation"
function filterNavigationItems(
  items: NavigationItem[],
  hasPermission: (permission: string) => boolean
): NavigationItem[] {
  return items.flatMap((item) => {
    const filteredChildren = item.items?.filter((child) =>
      child.permission ? hasPermission(child.permission) : true
    )

    if (item.items && filteredChildren?.length === 0) {
      return []
    }

    if (item.permission && !hasPermission(item.permission)) {
      return []
    }

    return [
      {
        ...item,
        items: filteredChildren,
      },
    ]
  })
}

function filterNavigationGroups(
  groups: NavigationGroup[],
  hasPermission: (permission: string) => boolean
): NavigationGroup[] {
  return groups
    .map((group) => ({
      ...group,
      items: filterNavigationItems(group.items, hasPermission),
    }))
    .filter((group) => group.items.length > 0)
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { state } = useSidebar()
  const { data: currentUser } = useCurrentUser()
  const { pathname } = useLocation()

  const { hasPermission, isPending, isError } = usePermissions()

  const user = currentUser?.user

  const filteredNavigation = filterNavigationGroups(
    navigationGroups,
    hasPermission
  )
  const [openItem, setOpenItem] = React.useState<string | null>(() => {
    for (const group of navigationGroups) {
      const activeItem = group.items.find(
        (item) =>
          (item.items?.length ?? 0) > 1 &&
          item.items?.some((subItem) => subItem.url === pathname)
      )

      if (activeItem) {
        return `${group.title}:${activeItem.title}`
      }
    }

    return null
  })

  React.useEffect(() => {
    for (const group of navigationGroups) {
      const activeItem = group.items.find(
        (item) =>
          (item.items?.length ?? 0) > 1 &&
          item.items?.some(
            (subItem) =>
              pathname === subItem.url || pathname.startsWith(`${subItem.url}/`)
          )
      )

      if (activeItem) {
        setOpenItem(`${group.title}:${activeItem.title}`)
        return
      }
    }
  }, [pathname])

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader
        className={`min-h-17 justify-center border-b border-sidebar-border bg-sidebar py-2 ${
          state === "collapsed" ? "px-1" : "px-4"
        }`}
      >
        {state === "collapsed" ? (
          <div className="group relative flex size-9 items-center justify-center">
            <Logo />
            <SidebarTrigger className="absolute inset-0 z-10 size-9 rounded-lg border border-sidebar-border bg-sidebar text-sidebar-foreground opacity-0 transition-opacity group-hover:opacity-100 hover:bg-sidebar-accent focus-visible:opacity-100" />
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3">
            <Logo />
            <SidebarTrigger className="size-9 rounded-lg border border-sidebar-border bg-sidebar text-sidebar-foreground hover:bg-sidebar-accent" />
          </div>
        )}
      </SidebarHeader>

      <SidebarContent className="overflow-x-hidden">
        {!isPending &&
          !isError &&
          filteredNavigation.map((group) => (
            <NavMain
              key={group.title}
              title={group.title}
              items={group.items}
              openItem={openItem}
              onOpenItemChange={setOpenItem}
            />
          ))}
      </SidebarContent>

      <SidebarFooter
        className={`border-t border-sidebar-border py-3 ${
          state === "collapsed" ? "px-2" : "px-3"
        }`}
      >
        {user && (
          <NavUser
            user={{
              name: user.name,
              email: user.email,
            }}
          />
        )}
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}
