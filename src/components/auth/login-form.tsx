import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Eye, EyeOff, Mail } from "lucide-react"
import { useState } from "react"
import { getApiErrorMessage } from "@/lib/api-error"
import { toast } from "sonner"
import { useNavigate } from "react-router-dom"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import * as z from "zod"
import { loginSchema } from "@/schemas/loginSchema"
import { loginUser, storeAuthSession } from "@/service/auth.service"
import { useQueryClient } from "@tanstack/react-query"
import { currentUserQueryKey } from "@/hooks/useCurrentUser"

export function LoginForm() {
  const [showPassword, setShowPassword] = useState(false)

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  })

  const navigate = useNavigate()
  const queryClient = useQueryClient()

  async function onSubmit(data: z.infer<typeof loginSchema>) {
    try {
      const response = await loginUser(data)

      if (response.user.role === "CUSTOMER") {
        toast.error("Access Denied", {
          description:
            "You don't have permission to access the admin dashboard.",
        })
        return
      }

      storeAuthSession(response)

      queryClient.setQueryData(currentUserQueryKey, {
        user: response.user,
        permissions: response.permissions,
      })

      toast.success("Login successful!", {
        description: `Welcome back, ${response.user.name}!`,
      })

      navigate("/products", { replace: true })
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <FieldGroup className="gap-5">
        {/* Email */}
        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field>
              <FieldLabel htmlFor="email">Email address</FieldLabel>

              <div className="relative">
                <Mail className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  {...field}
                  id="email"
                  type="email"
                  placeholder="admin@example.com"
                  className={`h-11 pl-10 ${
                    fieldState.invalid ? "border-destructive" : ""
                  }`}
                />
              </div>

              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* Password */}
        <Controller
          name="password"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field>
              <FieldLabel htmlFor="password">Password</FieldLabel>

              <div className="relative">
                <Input
                  {...field}
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  className={`h-11 pr-10 ${
                    fieldState.invalid ? "border-destructive" : ""
                  }`}
                />

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute top-1/2 right-1 size-8 -translate-y-1/2 text-muted-foreground"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </Button>
              </div>

              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* Login Button */}
        <Button
          type="submit"
          disabled={form.formState.isSubmitting}
          className="mt-2 h-11 w-full"
        >
          {form.formState.isSubmitting ? "Signing in..." : "Sign in"}
        </Button>
      </FieldGroup>
    </form>
  )
}
