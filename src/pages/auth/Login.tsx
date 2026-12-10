import { LoginForm } from "@/components/auth/login-form"
import { ShieldCheck } from "lucide-react"
import fallbackLogo from "@/assets/logo/logo.png"
import { useSiteLogo } from "@/hooks/cms/useSiteSettings"

export default function Login() {
  const { data: siteLogo } = useSiteLogo()

  return (
    <div className="flex min-h-svh items-center justify-center bg-muted/40 px-4 py-10">
      <div className="w-full max-w-105">
        {/* Branding */}
        <div className="mb-8 text-center">
          <img
            src={siteLogo?.imageUrl || fallbackLogo}
            alt={siteLogo?.alt || "Company Logo"}
            className="mx-auto h-16 max-w-56 object-contain"
            onError={(event) => {
              event.currentTarget.src = fallbackLogo
            }}
          />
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
