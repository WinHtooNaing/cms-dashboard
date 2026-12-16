import { Navigate } from "react-router-dom"
import { usePermissions } from "@/hooks/usePermissions"
import FullPageLoader from "../skeletons/FullPageLoader"
import { getDefaultRoute } from "@/config/navigation"

export default function DefaultRoute() {
  const { permissions, isPending } = usePermissions()

  if (isPending) {
    return <FullPageLoader />
  }

  return <Navigate to={getDefaultRoute(permissions)} replace />
}
