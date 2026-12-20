import {
  ArrowUpRight,
  Contact,
  FolderTree,
  Image as ImageIcon,
  Info,
  LayoutTemplate,
  QrCode,
  Sparkles,
} from "lucide-react"
import { Link } from "react-router-dom"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const cmsShortcuts = [
  {
    title: "Hero Carousel",
    description: "Homepage banners & slides",
    url: "/home",
    icon: ImageIcon,
    tone: "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300",
  },
  {
    title: "Featured Categories",
    description: "Homepage category showcase",
    url: "/home/category",
    icon: FolderTree,
    tone: "bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300",
  },
  {
    title: "New Collection",
    description: "Curated arrival products",
    url: "/home/new-collection",
    icon: Sparkles,
    tone: "bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300",
  },
  {
    title: "Payment QR",
    description: "K Pay & Wave Pay codes",
    url: "/payment-qr",
    icon: QrCode,
    tone: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
  },
  {
    title: "About Us",
    description: "Brand story, values & purpose",
    url: "/about/description",
    icon: Info,
    tone: "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
  },
  {
    title: "Contact & Footer",
    description: "Header logo, hours & links",
    url: "/contact/description",
    icon: Contact,
    tone: "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300",
  },
] as const

export function StorefrontCmsCard() {
  return (
    <Card className="rounded-2xl border border-border shadow-sm shadow-slate-950/5 ring-0">
      <CardHeader className="flex flex-row items-start justify-between gap-3 border-b border-border/70 pb-4">
        <div>
          <CardTitle className="flex items-center gap-2 text-base font-semibold">
            <LayoutTemplate className="size-4 text-primary" />
            Storefront content (CMS)
          </CardTitle>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Jump straight to storefront sections and brand settings.
          </p>
        </div>
        <Link
          to="/header"
          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-border bg-muted/40 px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          Header & Logo
          <ArrowUpRight className="size-3.5" />
        </Link>
      </CardHeader>
      <CardContent className="grid gap-2.5 pt-1 sm:grid-cols-2">
        {cmsShortcuts.map((shortcut) => {
          const Icon = shortcut.icon
          return (
            <Link
              key={shortcut.url}
              to={shortcut.url}
              className="group flex items-center gap-3 rounded-xl border border-border/80 bg-card p-3 transition-all hover:border-primary/30 hover:bg-muted/30"
            >
              <span className={`rounded-lg p-2 ${shortcut.tone}`}>
                <Icon className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground">
                  {shortcut.title}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {shortcut.description}
                </p>
              </div>
              <ArrowUpRight className="size-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
            </Link>
          )
        })}
      </CardContent>
    </Card>
  )
}
