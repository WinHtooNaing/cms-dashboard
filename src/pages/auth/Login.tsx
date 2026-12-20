import { LoginForm } from "@/components/auth/login-form"
import { BarChart3, Layers3, Package, ShieldCheck } from "lucide-react"
import fallbackLogo from "@/assets/logo/logo.png"
import { useSiteLogo } from "@/hooks/cms/useSiteSettings"

export default function Login() {
  const { data: siteLogo } = useSiteLogo()
  return (
    <main className="flex min-h-svh items-center justify-center bg-[#f5f7fb] p-4 sm:p-8 dark:bg-background">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-border bg-card shadow-xl shadow-slate-950/5 md:grid-cols-[0.95fr_1fr]">
        <section className="relative hidden min-h-145 flex-col justify-between overflow-hidden bg-[#29216c] p-10 text-white md:flex">
          <div className="absolute -right-32 -bottom-32 size-96 rounded-full border border-white/10" />
          <div className="absolute -right-20 -bottom-20 size-80 rounded-full border border-white/10" />
          <div className="absolute -right-8 -bottom-8 size-64 rounded-full border border-white/10" />
          <div className="relative flex items-center gap-3">
            <div className="rounded-xl bg-white/15 p-3">
              <Layers3 className="size-6" />
            </div>
            <div>
              <p className="font-semibold">Commerce Console</p>
              <p className="text-xs text-indigo-200">Admin workspace</p>
            </div>
          </div>
          <div className="relative">
            <div className="mb-6 flex gap-2 text-indigo-200">
              <span className="rounded-xl border border-white/15 bg-white/10 p-3">
                <BarChart3 className="size-5" />
              </span>
              <span className="rounded-xl border border-white/15 bg-white/10 p-3">
                <Package className="size-5" />
              </span>
            </div>
            <h1 className="max-w-sm text-4xl leading-tight font-bold tracking-tight">
              Your store, in one workspace.
            </h1>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-indigo-200">
              Manage products, track orders, and update your storefront content.
            </p>
          </div>
          <p className="relative text-xs text-indigo-200">
            Commerce administration
          </p>
        </section>
        <section className="flex flex-col justify-center px-6 py-10 sm:px-12 md:px-14">
          <img
            src={siteLogo?.imageUrl || fallbackLogo}
            alt={siteLogo?.alt || "Company logo"}
            className="mb-8 h-20 max-w-65 object-contain object-left"
            onError={(e) => {
              e.currentTarget.src = fallbackLogo
            }}
          />
          <h2 className="text-3xl font-bold tracking-[-0.04em]">
            Welcome back
          </h2>
          <p className="mt-2 mb-8 text-sm text-muted-foreground">
            Sign in to your administration workspace.
          </p>
          <LoginForm />
          <p className="mt-8 flex items-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="size-4 text-primary" /> Administrator access
          </p>
        </section>
      </div>
    </main>
  )
}
