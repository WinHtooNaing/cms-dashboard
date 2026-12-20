import { useSidebar } from "@/components/ui/sidebar"
import { useSiteLogo } from "@/hooks/cms/useSiteSettings"

export function Logo() {
  const { state } = useSidebar()
  const { data } = useSiteLogo()
  if (!data?.imageUrl) return null

  return (
    <div
      className={`flex h-12.5 min-w-0 items-center ${state === "collapsed" ? "justify-center" : ""}`}
    >
      <div
        className={`flex shrink-0 items-center justify-center overflow-hidden ${
          state === "collapsed"
            ? "size-8 rounded-xl border border-border bg-white p-1.5 shadow-sm"
            : "size-30"
        }`}
      >
        <img
          src={data.imageUrl}
          alt={data.alt || "Company logo"}
          className="size-full object-contain"
        />
      </div>
    </div>
  )
}
