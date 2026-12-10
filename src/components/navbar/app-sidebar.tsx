import * as React from "react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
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
      <SidebarHeader className="min-h-16 justify-center border-b border-sidebar-border/70 bg-sidebar px-4 py-2">
        <Logo />
      </SidebarHeader>

      <SidebarContent className="overflow-x-hidden py-5">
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

      <SidebarFooter className="border-t border-sidebar-border px-3 py-3">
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
