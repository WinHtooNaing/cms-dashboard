import { Tag } from "lucide-react"
import { PageHeader } from "@/components/common/PageHeader"
import { Card, CardContent } from "@/components/ui/card"
import BrandDataTable from "@/components/brands/BrandDataTable"

const BrandPage = () => {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="E-commerce"
        icon={Tag}
        title="Brands"
        description="Manage product brands, slugs, and descriptions for catalog filtering."
      />
      <Card className="gap-0 overflow-hidden rounded-2xl border border-border py-0 shadow-sm shadow-slate-950/5 ring-0">
        <CardContent className="p-5">
          <BrandDataTable />
        </CardContent>
      </Card>
    </div>
  )
}

export default BrandPage
