import type { ReactNode } from "react"
import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Clock3,
  CreditCard,
  Image as ImageIcon,
  LoaderCircle,
  MapPin,
  Package,
  Phone,
  ReceiptText,
  Truck,
  UserRound,
  X,
} from "lucide-react"
import { toast } from "sonner"
import { useNavigate, useParams } from "react-router-dom"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import {
  approveManualPayment,
  collectCodPayment,
  getOrderById,
  getPaymentAttemptForOrder,
  rejectManualPayment,
  updateOrderStatus,
} from "@/service/order.service"
import { getApiErrorMessage } from "@/lib/api-error"
import type { OrderDetails, OrderStatus, PaymentAttempt } from "@/types/order"

const ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PROCESSING"],
  PROCESSING: ["SHIPPED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
}

const orderStatusClassNames: Record<OrderStatus, string> = {
  PENDING:
    "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300",
  CONFIRMED:
    "border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-300",
  PROCESSING:
    "border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-900 dark:bg-orange-950/50 dark:text-orange-300",
  SHIPPED:
    "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900 dark:bg-sky-950/50 dark:text-sky-300",
  DELIVERED:
    "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300",
  CANCELLED:
    "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300",
}

const paymentStatusClassNames: Record<string, string> = {
  PENDING:
    "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300",
  UNDER_REVIEW:
    "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900 dark:bg-sky-950/50 dark:text-sky-300",
  PAID: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300",
  REJECTED:
    "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300",
  FAILED:
    "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300",
  REFUNDED:
    "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300",
}

const FULFILLMENT_STEPS: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
]

const parseAmount = (amount: string | number | null | undefined) => {
  if (typeof amount === "number") {
    return Number.isFinite(amount) ? amount : undefined
  }

  if (typeof amount !== "string" || !amount.trim()) return undefined

  const parsedAmount = Number(
    amount.replace(/,/g, "").replace(/MMK/gi, "").trim()
  )

  return Number.isFinite(parsedAmount) ? parsedAmount : undefined
}

const formatPrice = (amount: string | number | null | undefined) => {
  const parsedAmount = parseAmount(amount)

  return parsedAmount === undefined
    ? "Amount unavailable"
    : `${parsedAmount.toLocaleString("en-US")} MMK`
}

const formatDate = (date: string) => {
  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) return "Date unavailable"

  return parsedDate.toLocaleString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  })
}

const formatStatus = (status: string) =>
  status
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase())

const firstProvided = (...values: (string | null | undefined)[]) =>
  values.find((value) => typeof value === "string" && value.trim())?.trim() ?? ""

const getAddressValue = (
  value: OrderDetails["shippingAddress"] | OrderDetails["address"]
) =>
  typeof value === "string"
    ? value
    : firstProvided(value?.address, value?.fullAddress)

function OrderDetailsPage() {
  const navigate = useNavigate()
  const { id } = useParams()
  const {
    data: response,
    isPending,
    isError,
    error,
  } = useQuery({
    queryKey: ["admin", "order", id],
    queryFn: () => {
      if (!id) throw new Error("Order identifier is missing.")
      return getOrderById(id)
    },
    enabled: Boolean(id),
  })

  if (isPending) {
    return (
      <div className="space-y-6 p-6">
        <div className="h-8 w-56 animate-pulse rounded-md bg-muted" />
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="h-96 animate-pulse rounded-2xl bg-muted" />
          <div className="h-80 animate-pulse rounded-2xl bg-muted" />
        </div>
      </div>
    )
  }

  if (isError || !response?.data) {
    return (
      <div className="flex min-h-[55vh] flex-col items-center justify-center gap-4 p-6 text-center">
        <Package className="size-12 text-muted-foreground" />
        <div>
          <h1 className="text-xl font-semibold">Unable to load order</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {isError && error instanceof Error
              ? error.message
              : "The requested order could not be found."}
          </p>
        </div>
        <Button variant="outline" onClick={() => navigate("/order")}>
          <ArrowLeft className="size-4" />
          Back to orders
        </Button>
      </div>
    )
  }

  return (
    <OrderDetailsView order={response.data} onBack={() => navigate("/order")} />
  )
}

function OrderDetailsView({
  order,
  onBack,
}: {
  order: OrderDetails
  onBack: () => void
}) {
  const queryClient = useQueryClient()
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus | "">("")
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false)
  const [rejectionReason, setRejectionReason] = useState("")
  const totalItems = order.items.reduce(
    (total, item) => total + item.quantity,
    0
  )
  const itemsTotal =
    order.items.length > 0
      ? order.items.reduce<number | undefined>((total, item) => {
          if (total === undefined) return undefined

          const subtotal = parseAmount(item.subtotal)
          const unitPrice = parseAmount(item.unitPrice)
          const itemTotal =
            subtotal ??
            (unitPrice !== undefined ? unitPrice * item.quantity : undefined)

          return itemTotal === undefined ? undefined : total + itemTotal
        }, 0)
      : undefined
  const orderTotal = parseAmount(order.totalAmount) ?? itemsTotal
  const isManualPayment = order.paymentMethod.toUpperCase() === "MANUAL"
  const isCodPayment = order.paymentMethod.toUpperCase() === "COD"
  const canUpdateStatus =
    isCodPayment || order.paymentStatus.toUpperCase() === "PAID"
  const allowedNextStatuses = ORDER_TRANSITIONS[order.status].filter(
    (status) => canUpdateStatus || status === "CANCELLED"
  )
  const shippingContacts = [
    order.shippingDetails,
    order.shippingInfo,
    order.shipping,
    order.customer,
    typeof order.shippingAddress === "object" ? order.shippingAddress : null,
    typeof order.address === "object" ? order.address : null,
  ]
  const recipient = firstProvided(
    order.shippingName,
    order.recipientName,
    ...shippingContacts.flatMap((contact) => [
      contact?.recipientName,
      contact?.name,
      contact?.recipient,
    ])
  )
  const phone = firstProvided(
    order.shippingPhone,
    order.phone,
    ...shippingContacts.flatMap((contact) => [
      contact?.phone,
      contact?.phoneNumber,
    ])
  )
  const address = firstProvided(
    getAddressValue(order.shippingAddress),
    getAddressValue(order.address),
    ...shippingContacts.flatMap((contact) => [
      contact?.address,
      contact?.fullAddress,
    ])
  )

  const paymentAttemptQuery = useQuery({
    queryKey: ["admin", "payment-attempt", order.id],
    queryFn: () => getPaymentAttemptForOrder(order.id),
    enabled: isManualPayment,
  })

  const refreshOrderData = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["admin", "orders"] }),
      queryClient.invalidateQueries({ queryKey: ["admin", "order", order.id] }),
      queryClient.invalidateQueries({
        queryKey: ["admin", "payment-attempt", order.id],
      }),
      queryClient.invalidateQueries({ queryKey: ["admin", "payments"] }),
    ])
  }

  const orderStatusMutation = useMutation({
    mutationFn: (status: OrderStatus) => updateOrderStatus(order.id, status),
    onSuccess: async () => {
      toast.success("Order status updated")
      setSelectedStatus("")
      await refreshOrderData()
    },
    onError: (mutationError) => {
      toast.error(getApiErrorMessage(mutationError))
    },
  })

  const approvePaymentMutation = useMutation({
    mutationFn: (attempt: PaymentAttempt) => approveManualPayment(attempt.id),
    onSuccess: async () => {
      toast.success("Payment approved")
      setSelectedStatus("")

      try {
        if (order.status === "PENDING") {
          await updateOrderStatus(order.id, "CONFIRMED")
          toast.success("Order status updated to Confirmed")
        }
      } catch (mutationError) {
        toast.error(
          `Payment was approved, but the order status could not be updated: ${getApiErrorMessage(mutationError)}`
        )
      }

      await refreshOrderData()
    },
    onError: (mutationError) => {
      toast.error(getApiErrorMessage(mutationError))
    },
  })

  const rejectPaymentMutation = useMutation({
    mutationFn: ({
      attempt,
      reason,
    }: {
      attempt: PaymentAttempt
      reason: string
    }) => rejectManualPayment(attempt.id, reason),
    onSuccess: async () => {
      toast.success("Payment rejected")
      setRejectDialogOpen(false)
      setRejectionReason("")
      await refreshOrderData()
    },
    onError: (mutationError) => {
      toast.error(getApiErrorMessage(mutationError))
    },
  })

  const collectCodMutation = useMutation({
    mutationFn: () => collectCodPayment(order.id),
    onSuccess: async () => {
      toast.success("Cash collection confirmed")
      await refreshOrderData()
    },
    onError: (mutationError) => {
      toast.error(getApiErrorMessage(mutationError))
    },
  })

  const paymentAttempt = paymentAttemptQuery.data
  const isRejecting = rejectPaymentMutation.isPending

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 p-4 sm:p-6">
      <header className="flex flex-col gap-4 border-b pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <Button
            variant="outline"
            size="icon"
            aria-label="Back to orders"
            onClick={onBack}
            className="mt-1 shrink-0 sm:mt-0"
          >
            <ArrowLeft className="size-4" />
          </Button>
          <div className="min-w-0">
            <p className="text-sm text-muted-foreground">Order details</p>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-semibold tracking-tight break-all sm:text-2xl">
                {order.orderNumber}
              </h1>
              <Badge
                variant="outline"
                className={orderStatusClassNames[order.status]}
              >
                {formatStatus(order.status)}
              </Badge>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Placed {formatDate(order.createdAt)}
            </p>
          </div>
        </div>
        <Button variant="outline" onClick={onBack}>
          All orders
        </Button>
      </header>

      <OrderFulfillmentStepper status={order.status} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <main className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="size-5 text-primary" />
                Items
                <span className="text-sm font-normal text-muted-foreground">
                  ({totalItems})
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {order.items.length > 0 ? (
                <div className="divide-y">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                    >
                      <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-muted">
                        <Package className="size-6 text-muted-foreground" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium">{item.productName}</p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {formatPrice(item.unitPrice)} × {item.quantity}
                        </p>
                      </div>
                      <p className="font-semibold sm:text-right">
                        {formatPrice(item.subtotal)}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="py-4 text-sm text-muted-foreground">
                  No items were included in this order.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserRound className="size-5 text-primary" />
                Customer & delivery
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-5 sm:grid-cols-2">
              <DetailField
                icon={<UserRound className="size-4" />}
                label="Recipient"
                value={recipient}
              />
              <DetailField
                icon={<Phone className="size-4" />}
                label="Phone"
                value={phone}
              />
              <DetailField
                icon={<MapPin className="size-4" />}
                label="Shipping address"
                value={address}
                className="sm:col-span-2"
              />
            </CardContent>
          </Card>

          {order.note && (
            <Card>
              <CardHeader>
                <CardTitle>Customer note</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm whitespace-pre-wrap">{order.note}</p>
              </CardContent>
            </Card>
          )}

          {isManualPayment && (
            <PaymentProofCard
              order={order}
              paymentAttempt={paymentAttempt}
              isLoading={paymentAttemptQuery.isPending}
              error={
                paymentAttemptQuery.isError
                  ? getApiErrorMessage(paymentAttemptQuery.error)
                  : undefined
              }
              onApprove={() => {
                if (paymentAttempt)
                  approvePaymentMutation.mutate(paymentAttempt)
              }}
              isApproving={approvePaymentMutation.isPending}
              onReject={() => setRejectDialogOpen(true)}
            />
          )}
        </main>

        <aside className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ReceiptText className="size-5 text-primary" />
                Order summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Items</span>
                <span>{totalItems}</span>
              </div>
              <Separator />
              <div className="flex items-end justify-between gap-3">
                <span className="font-medium">Order total</span>
                <span className="text-xl font-semibold">
                  {formatPrice(orderTotal)}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Truck className="size-5 text-primary" />
                Order status
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-muted-foreground">
                  Current status
                </span>
                <Badge
                  variant="outline"
                  className={orderStatusClassNames[order.status]}
                >
                  {formatStatus(order.status)}
                </Badge>
              </div>
              {!canUpdateStatus && order.status === "PENDING" && (
                <p className="text-sm text-muted-foreground">
                  Payment must be approved before this order can be processed.
                  You can still cancel it.
                </p>
              )}
              {allowedNextStatuses.length > 0 ? (
                <div className="space-y-3">
                  <Select
                    value={selectedStatus}
                    onValueChange={(value) =>
                      setSelectedStatus(value as OrderStatus | "")
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Choose next status" />
                    </SelectTrigger>
                    <SelectContent>
                      {allowedNextStatuses.map((status) => (
                        <SelectItem key={status} value={status}>
                          {formatStatus(status)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button
                    className="w-full"
                    disabled={
                      !selectedStatus ||
                      orderStatusMutation.isPending ||
                      selectedStatus === order.status
                    }
                    onClick={() => {
                      if (
                        selectedStatus &&
                        allowedNextStatuses.includes(selectedStatus)
                      ) {
                        orderStatusMutation.mutate(selectedStatus)
                      }
                    }}
                  >
                    {orderStatusMutation.isPending ? (
                      <LoaderCircle className="size-4 animate-spin" />
                    ) : (
                      <Check className="size-4" />
                    )}
                    {selectedStatus === "CANCELLED"
                      ? "Cancel order"
                      : "Update order status"}
                  </Button>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  This order is in a final status and can’t be changed further.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="size-5 text-primary" />
                Payment
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="text-muted-foreground">Method</span>
                <span className="font-medium">
                  {isManualPayment
                    ? "Manual payment"
                    : isCodPayment
                      ? "Cash on delivery"
                      : formatStatus(order.paymentMethod)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="text-muted-foreground">Payment status</span>
                <Badge
                  variant="outline"
                  className={
                    paymentStatusClassNames[order.paymentStatus] ??
                    "border-border bg-muted text-muted-foreground"
                  }
                >
                  {formatStatus(order.paymentStatus)}
                </Badge>
              </div>
              {isCodPayment && order.paymentStatus !== "PAID" && (
                <div className="border-t pt-4">
                  {order.status === "DELIVERED" ? (
                    <Button
                      className="w-full"
                      disabled={collectCodMutation.isPending}
                      onClick={() => collectCodMutation.mutate()}
                    >
                      {collectCodMutation.isPending ? (
                        <LoaderCircle className="size-4 animate-spin" />
                      ) : (
                        <Check className="size-4" />
                      )}
                      Confirm cash collected
                    </Button>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      Cash collection can be confirmed after the order is
                      delivered.
                    </p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarDays className="size-5 text-primary" />
                Order activity
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <DetailField
                icon={<CalendarDays className="size-4" />}
                label="Created"
                value={formatDate(order.createdAt)}
              />
              <DetailField
                icon={<Clock3 className="size-4" />}
                label="Last updated"
                value={formatDate(order.updatedAt)}
              />
            </CardContent>
          </Card>
        </aside>
      </div>

      {isManualPayment && paymentAttempt && (
        <Dialog
          open={rejectDialogOpen}
          onOpenChange={(open) => {
            if (!isRejecting) setRejectDialogOpen(open)
          }}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Reject payment proof?</DialogTitle>
              <DialogDescription>
                Add a reason so the customer knows why this payment was
                rejected.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2">
              <Label htmlFor="rejection-reason">Rejection reason</Label>
              <Textarea
                id="rejection-reason"
                value={rejectionReason}
                onChange={(event) => setRejectionReason(event.target.value)}
                placeholder="For example, the transaction reference could not be verified."
                maxLength={500}
              />
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                disabled={isRejecting}
                onClick={() => setRejectDialogOpen(false)}
              >
                Keep payment
              </Button>
              <Button
                variant="destructive"
                disabled={!rejectionReason.trim() || isRejecting}
                onClick={() =>
                  rejectPaymentMutation.mutate({
                    attempt: paymentAttempt,
                    reason: rejectionReason.trim(),
                  })
                }
              >
                {isRejecting && (
                  <LoaderCircle className="size-4 animate-spin" />
                )}
                Reject payment
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}

function PaymentProofCard({
  order,
  paymentAttempt,
  isLoading,
  error,
  onApprove,
  isApproving,
  onReject,
}: {
  order: OrderDetails
  paymentAttempt: PaymentAttempt | null | undefined
  isLoading: boolean
  error?: string
  onApprove: () => void
  isApproving: boolean
  onReject: () => void
}) {
  const isUnderReview = paymentAttempt?.status === "UNDER_REVIEW"

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <CardTitle className="flex items-center gap-2">
            <ImageIcon className="size-5 text-primary" />
            Payment proof
          </CardTitle>
          {paymentAttempt && (
            <Badge
              variant="outline"
              className={
                paymentStatusClassNames[paymentAttempt.status] ??
                "border-border bg-muted text-muted-foreground"
              }
            >
              {formatStatus(paymentAttempt.status)}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          <div className="h-48 animate-pulse rounded-xl bg-muted" />
        ) : error ? (
          <p className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
            Could not load the payment attempt: {error}
          </p>
        ) : paymentAttempt ? (
          <>
            <div className="grid gap-3 rounded-xl bg-muted/40 p-4 sm:grid-cols-2">
              <DetailField
                icon={<CreditCard className="size-4" />}
                label="Payment provider"
                value={
                  paymentAttempt.providerCode
                    ? formatStatus(paymentAttempt.providerCode)
                    : formatStatus(paymentAttempt.method)
                }
              />
              <DetailField
                icon={<CalendarDays className="size-4" />}
                label="Submitted"
                value={formatDate(paymentAttempt.submittedAt)}
              />
              {paymentAttempt.transactionReference && (
                <DetailField
                  icon={<ReceiptText className="size-4" />}
                  label="Transaction reference"
                  value={paymentAttempt.transactionReference}
                  className="sm:col-span-2"
                />
              )}
            </div>
            {paymentAttempt.proofUrl ? (
              <a
                href={paymentAttempt.proofUrl}
                target="_blank"
                rel="noreferrer"
                className="group block overflow-hidden rounded-xl border bg-muted/30"
              >
                <img
                  src={paymentAttempt.proofUrl}
                  alt={`Payment proof for ${order.orderNumber}`}
                  className="max-h-110 w-full object-contain"
                />
                <span className="block border-t px-4 py-3 text-sm font-medium text-primary group-hover:underline">
                  Open full-size proof
                </span>
              </a>
            ) : (
              <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed bg-muted/20 px-5 py-8 text-center">
                <ImageIcon className="size-8 text-muted-foreground" />
                <p className="font-medium">No payment proof attached</p>
              </div>
            )}
            {paymentAttempt.rejectionReason && (
              <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
                <span className="font-medium">Rejection reason: </span>
                {paymentAttempt.rejectionReason}
              </p>
            )}
            {isUnderReview && (
              <div className="flex flex-col gap-2 border-t pt-4 sm:flex-row sm:justify-end">
                <Button
                  variant="outline"
                  className="text-destructive hover:text-destructive"
                  onClick={onReject}
                  disabled={isApproving}
                >
                  <X className="size-4" />
                  Reject proof
                </Button>
                <Button onClick={onApprove} disabled={isApproving}>
                  {isApproving ? (
                    <LoaderCircle className="size-4 animate-spin" />
                  ) : (
                    <Check className="size-4" />
                  )}
                  Approve payment
                </Button>
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed bg-muted/20 px-5 py-8 text-center">
            <ImageIcon className="size-8 text-muted-foreground" />
            <p className="font-medium">No manual payment attempt found</p>
            <p className="text-sm text-muted-foreground">
              This order does not currently have a submitted proof to review.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function OrderFulfillmentStepper({ status }: { status: OrderStatus }) {
  if (status === "CANCELLED") {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50/70 px-5 py-3.5 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
        <X className="size-4 shrink-0" />
        <span className="font-medium">
          This order has been cancelled and will not be fulfilled.
        </span>
      </div>
    )
  }

  const currentIndex = FULFILLMENT_STEPS.indexOf(status)

  return (
    <Card className="gap-0 rounded-2xl border border-border py-0 shadow-sm shadow-slate-950/5 ring-0">
      <CardContent className="px-5 py-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {FULFILLMENT_STEPS.map((step, index) => {
            const completed = index <= currentIndex
            const isCurrent = index === currentIndex
            return (
              <div key={step} className="flex items-center gap-2.5">
                <div
                  className={`flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition-colors ${
                    completed
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-muted/50 text-muted-foreground"
                  } ${isCurrent ? "ring-4 ring-primary/15" : ""}`}
                >
                  {index < currentIndex ? <Check className="size-3.5" /> : index + 1}
                </div>
                <div className="min-w-0">
                  <p
                    className={`truncate text-xs font-semibold ${
                      completed ? "text-foreground" : "text-muted-foreground"
                    }`}
                  >
                    {formatStatus(step)}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {isCurrent ? "Current stage" : completed ? "Completed" : "Upcoming"}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

function DetailField({
  icon,
  label,
  value,
  className,
}: {
  icon: ReactNode
  label: string
  value: string
  className?: string
}) {
  return (
    <div className={className}>
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        {icon}
        <span>{label}</span>
      </div>
      <p className="wrap-break mt-1 font-medium">{value || "Not provided"}</p>
    </div>
  )
}

export default OrderDetailsPage
