import { ChevronRight } from "lucide-react"

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "@/components/ui/sidebar"

import { NavLink, useLocation } from "react-router-dom"

import type { NavigationItem } from "@/config/navigation"

type NavMainProps = {
  title: string
  items: NavigationItem[]
  openItem: string | null
  onOpenItemChange: (item: string | null) => void
}

export function NavMain({
  title,
  items,
  openItem,
  onOpenItemChange,
}: NavMainProps) {
  const location = useLocation()

  const { isMobile, setOpenMobile } = useSidebar()

  return (
    <SidebarGroup>
      <SidebarGroupLabel className="mb-2 px-3 text-[10px] font-semibold tracking-[0.14em] text-muted-foreground/75 uppercase">
        {title}
      </SidebarGroupLabel>

      <SidebarMenu>
        {items.map((item) => {
          const itemKey = `${title}:${item.title}`
          const matchingRoutes = (item.items ?? [])
            .filter(
              (subItem) =>
                location.pathname === subItem.url ||
                location.pathname.startsWith(`${subItem.url}/`)
            )
            .sort((a, b) => b.url.length - a.url.length)
          const isActive = matchingRoutes.length > 0

          if (item.items?.length === 1) {
            const subItem = item.items[0]

            return (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  tooltip={item.title}
                  className="h-10 rounded-lg px-3 text-[13px] font-medium transition-colors"
                  isActive={isActive}
                  render={
                    <NavLink
                      to={subItem.url}
                      onClick={() => {
                        if (isMobile) {
                          setOpenMobile(false)
                        }
                      }}
                    />
                  }
                >
                  {item.icon && <item.icon className="size-4" />}
                  <span>{item.title}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )
          }

          return (
            <Collapsible
              key={item.title}
              open={openItem === itemKey}
              onOpenChange={(open) => onOpenItemChange(open ? itemKey : null)}
              className="group/collapsible"
            >
              <SidebarMenuItem>
                <CollapsibleTrigger
                  render={
                    <SidebarMenuButton
                      tooltip={item.title}
                      className="h-10 rounded-lg px-3 text-[13px] font-medium transition-colors"
                      isActive={isActive}
                    />
                  }
                >
                  {item.icon && <item.icon className="size-4" />}

                  <span>{item.title}</span>

                  {item.items && item.items.length > 1 && (
                    <ChevronRight className="ml-auto size-4 transition-transform duration-200 group-data-open/collapsible:rotate-90" />
                  )}
                </CollapsibleTrigger>

                <CollapsibleContent>
                  <SidebarMenuSub>
                    {item.items?.map((subItem) => (
                      <SidebarMenuSubItem key={subItem.url}>
                        <SidebarMenuSubButton
                          isActive={matchingRoutes[0]?.url === subItem.url}
                          className="rounded-lg hover:bg-sidebar-accent hover:text-sidebar-accent-foreground data-active:bg-sidebar-accent data-active:text-sidebar-accent-foreground"
                          render={
                            <NavLink
                              to={subItem.url}
                              onClick={() => {
                                if (isMobile) {
                                  setOpenMobile(false)
                                }
                              }}
                            />
                          }
                        >
                          <span>{subItem.title}</span>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    ))}
                  </SidebarMenuSub>
                </CollapsibleContent>
              </SidebarMenuItem>
            </Collapsible>
          )
        })}
      </SidebarMenu>
    </SidebarGroup>
  )
}
