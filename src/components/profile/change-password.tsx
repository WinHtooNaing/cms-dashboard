import { useState } from "react"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"

import {
  Eye,
  EyeOff,
  LockKeyhole,
  ShieldCheck,
  Loader2,
  Save,
  RotateCcw,
} from "lucide-react"

import { toast } from "sonner"

// Validation Schema
const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),

    newPassword: z
      .string()
      .min(8, "Password must contain at least 8 characters"),

    confirmPassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: "New password must be different from current password",
    path: ["newPassword"],
  })

type PasswordFormValues = z.infer<typeof passwordSchema>

export function ChangePassword() {
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),

    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  })

  async function onSubmit(values: PasswordFormValues) {
    try {
      // Connect your change-password API here.
      // Example:
      // await changePassword(values)

      console.log(values)

      toast.success("Password updated successfully")

      reset()
    } catch (error) {
      console.error(error)
      toast.error("Failed to update password")
    }
  }

  function togglePassword(field: keyof typeof showPasswords) {
    setShowPasswords((prev) => ({
      ...prev,
      [field]: !prev[field],
    }))
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-primary/10 p-2.5">
            <LockKeyhole className="size-5 text-primary" />
          </div>

          <div className="space-y-1">
            <CardTitle>Change Password</CardTitle>

            <CardDescription>
              Update your password to keep your account secure.
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="grid gap-5 md:grid-cols-2">
            {/* Current Password */}
            <div className="space-y-2">
              <Label htmlFor="currentPassword">Current Password</Label>

              <div className="relative">
                <Input
                  id="currentPassword"
                  type={showPasswords.current ? "text" : "password"}
                  placeholder="Enter current password"
                  className="h-10 pr-10"
                  {...register("currentPassword")}
                />

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => togglePassword("current")}
                  className="absolute top-1/2 right-1 size-8 -translate-y-1/2"
                  aria-label="Toggle current password visibility"
                >
                  {showPasswords.current ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </Button>
              </div>

              {errors.currentPassword && (
                <p className="text-sm text-destructive">
                  {errors.currentPassword.message}
                </p>
              )}
            </div>

            {/* New Password */}
            <div className="space-y-2">
              <Label htmlFor="newPassword">New Password</Label>

              <div className="relative">
                <Input
                  id="newPassword"
                  type={showPasswords.new ? "text" : "password"}
                  placeholder="Enter new password"
                  className="h-10 pr-10"
                  {...register("newPassword")}
                />

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => togglePassword("new")}
                  className="absolute top-1/2 right-1 size-8 -translate-y-1/2"
                  aria-label="Toggle new password visibility"
                >
                  {showPasswords.new ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </Button>
              </div>

              {errors.newPassword && (
                <p className="text-sm text-destructive">
                  {errors.newPassword.message}
                </p>
              )}
            </div>

            {/* Confirm Password */}
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="confirmPassword">Confirm New Password</Label>

              <div className="relative md:max-w-[calc(50%-10px)]">
                <Input
                  id="confirmPassword"
                  type={showPasswords.confirm ? "text" : "password"}
                  placeholder="Confirm your new password"
                  className="h-10 pr-10"
                  {...register("confirmPassword")}
                />

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => togglePassword("confirm")}
                  className="absolute top-1/2 right-1 size-8 -translate-y-1/2"
                  aria-label="Toggle confirm password visibility"
                >
                  {showPasswords.confirm ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </Button>
              </div>

              {errors.confirmPassword && (
                <p className="text-sm text-destructive">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>
          </div>

          {/* Security Information */}
          <div className="flex items-start gap-3 rounded-lg border bg-muted/40 p-4">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-muted-foreground" />

            <div className="space-y-1">
              <p className="text-sm font-medium">Password security</p>

              <p className="text-xs leading-relaxed text-muted-foreground">
                Choose a strong password with at least 8 characters. Avoid using
                passwords that you use for other accounts.
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap justify-end gap-2 border-t pt-5">
            <Button
              type="button"
              variant="outline"
              onClick={() => reset()}
              disabled={!isDirty || isSubmitting}
            >
              <RotateCcw className="mr-2 size-4" />
              Cancel
            </Button>

            <Button type="submit" disabled={!isDirty || isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <Save className="mr-2 size-4" />
                  Update Password
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
