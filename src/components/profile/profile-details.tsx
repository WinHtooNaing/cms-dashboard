import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"

import {
  CalendarDays,
  ShieldCheck,
  Pencil,
  Mail,
  Phone,
  UserRound,
} from "lucide-react"

import type { UserProfile } from "@/service/profile.service"

type Props = {
  user: UserProfile
  onEdit: () => void
  onChangePassword: () => void
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(date))
}

function DetailItem({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType
  label: string
  value: string
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="rounded-md bg-muted p-2">
        <Icon className="size-4 text-muted-foreground" />
      </div>

      <div className="min-w-0 space-y-1">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-sm font-medium break-all">
          {value || "Not provided"}
        </p>
      </div>
    </div>
  )
}

export function ProfileDetails({ user, onEdit, onChangePassword }: Props) {
  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <Card>
        <CardContent className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center">
          <Avatar className="size-20 border">
            <AvatarFallback className="bg-primary/10 text-xl font-semibold text-primary">
              {getInitials(user.name)}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1 space-y-2">
            <div>
              <h2 className="text-xl font-semibold">{user.name}</h2>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary">
                <ShieldCheck className="mr-1 size-3" />
                {user.role.name}
              </Badge>

              <Badge
                variant="outline"
                className={
                  user.isActive
                    ? "border-green-500/30 bg-green-500/10 text-green-600"
                    : "border-red-500/30 bg-red-500/10 text-red-600"
                }
              >
                {user.status}
              </Badge>
            </div>
          </div>

          <Button onClick={onEdit} variant="outline">
            <Pencil className="mr-2 size-4" />
            Edit Profile
          </Button>
        </CardContent>
      </Card>

      {/* Personal Information */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Personal Information</CardTitle>
        </CardHeader>

        <CardContent className="grid gap-6 sm:grid-cols-2">
          <DetailItem icon={UserRound} label="Full Name" value={user.name} />

          <DetailItem icon={Mail} label="Email Address" value={user.email} />

          <DetailItem
            icon={Phone}
            label="Phone Number"
            value={user.phone || "Not provided"}
          />

          <DetailItem
            icon={ShieldCheck}
            label="Account Role"
            value={user.role.name}
          />
        </CardContent>
      </Card>

      {/* Account Security */}
      <Card>
        <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h3 className="font-semibold">Account Security</h3>

            <p className="text-sm text-muted-foreground">
              Manage your password and keep your account secure.
            </p>

            <p className="pt-1 text-sm font-medium tracking-widest">
              ••••••••••••••
            </p>
          </div>

          <Button variant="outline" onClick={onChangePassword}>
            <ShieldCheck className="mr-2 size-4" />
            Change Password
          </Button>
        </CardContent>
      </Card>

      {/* Account Information */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Account Information</CardTitle>
        </CardHeader>

        <CardContent className="grid gap-6 sm:grid-cols-2">
          <DetailItem
            icon={CalendarDays}
            label="Member Since"
            value={formatDate(user.createdAt)}
          />

          <DetailItem
            icon={CalendarDays}
            label="Last Updated"
            value={formatDate(user.updatedAt)}
          />
        </CardContent>
      </Card>
    </div>
  )
}
