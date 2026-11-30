import { LoginForm } from "@/components/auth/login-form"
import { ShieldCheck } from "lucide-react"

export default function Login() {
  return (
    <div className="flex min-h-svh items-center justify-center bg-muted/40 px-4 py-10">
      <div className="w-full max-w-105">
        {/* Branding */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-primary">
            Tech Haven
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Administration Portal
          </p>
        </div>

        {/* Login Card */}
        <div className="rounded-xl border bg-card p-7 shadow-sm sm:p-8">
          <div className="mb-7">
            <h2 className="text-2xl font-semibold tracking-tight">
              Welcome back
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Enter your credentials to access your dashboard.
            </p>
          </div>

          <LoginForm />
        </div>

        {/* Footer */}
        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <ShieldCheck className="size-3.5" />
          Secure administrator access
        </div>

        <p className="mt-4 text-center text-xs text-muted-foreground">
          © 2026 Tech Haven. All rights reserved.
        </p>
      </div>
    </div>
  )
}
