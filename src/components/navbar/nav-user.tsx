import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"

import { ChevronsUpDownIcon, LogOutIcon, UserRound } from "lucide-react"

import { Link, useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { logoutUser } from "@/service/auth.service"
import { useQueryClient } from "@tanstack/react-query"

type User = {
  name: string
  email: string
  avatar?: string
}

export function NavUser({ user }: { user: User }) {
  const { isMobile, state } = useSidebar()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  async function handleLogout() {
    const logoutRequest = logoutUser()
    queryClient.clear()
    navigate("/login", { replace: true })

    try {
      await logoutRequest
      toast.success("Logged out successfully")
    } catch (error) {
      console.error("Logout error:", error)
      toast.error(
        "You were logged out here, but the server session may remain."
      )
    }
  }

  const initials = user.name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton
                size="lg"
                className={`aria-expanded:bg-muted ${
                  state === "collapsed" ? "justify-center" : ""
                }`}
              />
            }
          >
            <Avatar>
              {user.avatar && <AvatarImage src={user.avatar} alt={user.name} />}
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>

            <div
              className={`grid flex-1 text-left text-sm leading-tight ${
                state === "collapsed" ? "hidden" : ""
              }`}
            >
              <span className="truncate font-medium">{user.name}</span>
              <span className="truncate text-xs">{user.email}</span>
            </div>

            {state !== "collapsed" && (
              <ChevronsUpDownIcon className="ml-auto size-4" />
            )}
          </DropdownMenuTrigger>

          <DropdownMenuContent
            className="w-56"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel className="p-0 font-normal">
                <div className="flex items-center justify-center gap-2 px-2 py-2">
                  <Avatar>
                    {user.avatar && (
                      <AvatarImage src={user.avatar} alt={user.name} />
                    )}
                    <AvatarFallback>{initials}</AvatarFallback>
                  </Avatar>

                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-medium">{user.name}</span>
                    <span className="truncate text-xs">{user.email}</span>
                  </div>
                </div>
              </DropdownMenuLabel>
            </DropdownMenuGroup>

            <DropdownMenuSeparator />

            <DropdownMenuGroup>
              <DropdownMenuItem
                render={<Link to="/profile" />}
                className="cursor-pointer"
              >
                <UserRound className="mr-2 size-4" />
                Profile
              </DropdownMenuItem>
            </DropdownMenuGroup>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              onClick={handleLogout}
              className="cursor-pointer text-red-500 focus:text-red-500"
            >
              <LogOutIcon className="mr-2 size-4" />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
