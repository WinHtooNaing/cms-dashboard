import { useState } from "react"

import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"

import { ArrowLeft, RefreshCw } from "lucide-react"

import { useProfile } from "@/hooks/useProfile"

import { ProfileDetails } from "@/components/profile/profile-details"
import { ProfileForm } from "@/components/profile/profile-form"
import { ChangePassword } from "@/components/profile/change-password"

type ProfileView = "overview" | "edit" | "password"

export default function ProfilePage() {
  const [view, setView] = useState<ProfileView>("overview")

  const { data: user, isLoading, isError, refetch, isFetching } = useProfile()

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-4 w-72" />
        <Skeleton className="h-36 w-full rounded-xl" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    )
  }

  if (isError || !user) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center gap-3 py-12 text-center">
          <h2 className="text-lg font-semibold">Unable to load profile</h2>

          <p className="text-sm text-muted-foreground">
            Something went wrong while fetching your profile.
          </p>

          <Button
            variant="outline"
            onClick={() => refetch()}
            disabled={isFetching}
          >
            <RefreshCw
              className={`mr-2 size-4 ${isFetching ? "animate-spin" : ""}`}
            />
            Try Again
          </Button>
        </CardContent>
      </Card>
    )
  }

  const pageTitles = {
    overview: {
      title: "My Profile",
      description: "Manage your personal information and account settings.",
    },
    edit: {
      title: "Edit Profile",
      description: "Update your personal information and contact details.",
    },
    password: {
      title: "Change Password",
      description: "Update your password to keep your account secure.",
    },
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {pageTitles[view].title}
          </h1>

          <p className="text-sm text-muted-foreground">
            {pageTitles[view].description}
          </p>
        </div>

        {view !== "overview" && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setView("overview")}
          >
            <ArrowLeft className="mr-2 size-4" />
            Back to Profile
          </Button>
        )}
      </div>

      {/* Content */}
      {view === "overview" && (
        <ProfileDetails
          user={user}
          onEdit={() => setView("edit")}
          onChangePassword={() => setView("password")}
        />
      )}

      {view === "edit" && <ProfileForm user={user} />}

      {view === "password" && <ChangePassword />}
    </div>
  )
}
