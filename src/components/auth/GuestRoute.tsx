import { Navigate, Outlet } from "react-router-dom"
import { isAuthenticated } from "@/lib/auth"
import { useCurrentUser } from "@/hooks/useCurrentUser"
import { getDefaultRoute } from "@/config/navigation"
import FullPageLoader from "../skeletons/FullPageLoader"

export function GuestRoute() {
  const authenticated = isAuthenticated()
  const { data, isPending } = useCurrentUser()

  if (authenticated && data) {
    return <Navigate to={getDefaultRoute(data.permissions)} replace />
  }

  if (authenticated && isPending) {
    return <FullPageLoader />
  }

  return <Outlet />
}
