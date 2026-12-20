import { ShoppingCart } from "lucide-react"
import { PageHeader } from "@/components/common/PageHeader"
import { Card, CardContent } from "@/components/ui/card"
import OrderDataTable from "@/components/orders/OrderDataTable"

const Orders = () => (
  <div className="space-y-6">
    <PageHeader
      eyebrow="E-commerce"
      icon={ShoppingCart}
      title="Orders"
      description="Track customer orders, verify manual payment proofs, and manage fulfillment."
    />

    <Card className="gap-0 overflow-hidden rounded-2xl border border-border py-0 shadow-sm shadow-slate-950/5 ring-0">
      <CardContent className="p-5">
        <OrderDataTable />
      </CardContent>
    </Card>
  </div>
)

export default Orders
