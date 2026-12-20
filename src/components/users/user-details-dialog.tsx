import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Shield, CircleSlash } from "lucide-react"
import { useState } from "react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

import type { UserDialogProps } from "./types"

import { getRoles } from "@/service/role.service"

type UserDetailsDialogProps = UserDialogProps & {
  roles: Awaited<ReturnType<typeof getRoles>>
  currentUserId?: string
  onAssignRole?: (user: import("@/types/user").User) => void
  onUpdateStatus?: (user: import("@/types/user").User, status: import("@/types/user").UserStatus) => void
}

const roleStyles: Record<string, string> = {
  ADMIN: "bg-red-100 text-red-700",
  STAFF: "bg-blue-100 text-blue-700",
  CUSTOMER: "bg-green-100 text-green-700",
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
}

export function UserDetailsDialog({
  user,
  open,
  onOpenChange,
  roles,
  currentUserId,
  onAssignRole,
  onUpdateStatus,
}: UserDetailsDialogProps) {
  const selectedRole = roles.find((role) => role.id === user?.roleId)
  const [statusDialogOpen, setStatusDialogOpen] = useState(false)

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="flex max-h-[90vh] flex-col overflow-hidden sm:max-w-xl">
        <DialogHeader className="shrink-0">
          <DialogTitle>User Details</DialogTitle>

          <DialogDescription>
            Personal information and assigned permissions.
          </DialogDescription>
        </DialogHeader>

        {user && (
          <div className="min-h-0 flex-1 scrollbar-none space-y-5 overflow-y-auto">
            <div className="flex items-center gap-3">
              <Avatar className="size-12">
                <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
              </Avatar>

              <div>
                <h3 className="font-semibold">{user.name}</h3>
                <p className="text-sm text-muted-foreground">{user.email}</p>
              </div>
            </div>

            <Separator />

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Phone</p>
                <p className="mt-1 font-medium">
                  {user.phone ?? "Not provided"}
                </p>
              </div>

              <div>
                <p className="text-muted-foreground">Role</p>
                <Badge
                  variant="outline"
                  className={`mt-1 ${roleStyles[user.role.name] ?? ""}`}
                >
                  {user.role.name}
                </Badge>
              </div>

              <div className="col-span-2">
                <p className="text-muted-foreground">Joined Date</p>
                <p className="mt-1 font-medium">
                  {new Date(user.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            <Separator />

            <div>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-semibold">Assigned Permissions</h3>

                <Badge variant="secondary">
                  {selectedRole?.permissions.length ?? 0} permissions
                </Badge>
              </div>

              {selectedRole?.permissions.length ? (
                <div className="space-y-2">
                  {selectedRole.permissions.map((permission) => (
                    <div key={permission.id} className="rounded-md border p-3">
                      <p className="text-sm font-medium">{permission.code}</p>
                      <p className="text-xs text-muted-foreground">
                        {permission.description}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="rounded-md border p-4 text-sm text-muted-foreground">
                  This role currently has no assigned permissions.
                </p>
              )}
            </div>

            <div className="flex flex-wrap justify-end gap-2 border-t pt-4">
              {onAssignRole && (
                <Button
                  variant="outline"
                  disabled={user.id === currentUserId}
                  onClick={() => {
                    onOpenChange(false)
                    onAssignRole(user)
                  }}
                >
                  <Shield className="size-4" />
                  Assign Role
                </Button>
              )}
              {onUpdateStatus && (
                <Button
                  variant={user.status === "ACTIVE" ? "destructive" : "default"}
                  disabled={user.id === currentUserId}
                  onClick={() => setStatusDialogOpen(true)}
                >
                  <CircleSlash className="size-4" />
                  {user.status === "ACTIVE" ? "Deactivate" : "Activate"}
                </Button>
              )}
            </div>
          </div>
        )}
        </DialogContent>
      </Dialog>
      {user && onUpdateStatus && (
        <AlertDialog open={statusDialogOpen} onOpenChange={setStatusDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {user.status === "ACTIVE" ? "Deactivate User?" : "Activate User?"}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {user.status === "ACTIVE"
                  ? `Are you sure you want to deactivate ${user.name}'s account?`
                  : `Are you sure you want to activate ${user.name}'s account?`}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  onOpenChange(false)
                  onUpdateStatus(
                    user,
                    user.status === "ACTIVE" ? "DEACTIVATED" : "ACTIVE"
                  )
                }}
              >
                {user.status === "ACTIVE" ? "Deactivate" : "Activate"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </>
  )
}
