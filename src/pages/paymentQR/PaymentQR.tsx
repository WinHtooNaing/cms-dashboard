import { useEffect, useState } from "react"
import { Eye, ImagePlus, Pencil, QrCode, Upload } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import AboutPageHeader from "@/components/about/AboutPageHeader"
import { useDocuments } from "@/hooks/cms/useDocuments"
import { useDocumentSections } from "@/hooks/cms/useDocumentSections"
import { useUpdateSection } from "@/hooks/cms/useUpdateSection"
import { CMS_DOCUMENT_KEYS, PAYMENT_QR_SECTION_KEYS } from "@/constants/cms"
import type { CmsSection } from "@/types/cms"

const paymentMethods = [
  {
    key: PAYMENT_QR_SECTION_KEYS.KPAY,
    title: "K Pay",
    description: "KBZPay manual payment",
    accent: "bg-orange-500/10 text-orange-700 dark:text-orange-300",
  },
  {
    key: PAYMENT_QR_SECTION_KEYS.WAVE_PAY,
    title: "Wave Pay",
    description: "WavePay manual payment",
    accent: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
  },
] as const

type PaymentMethodKey = (typeof paymentMethods)[number]["key"]

const normalize = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9]/g, "")

const getPaymentMethodKey = (section: CmsSection): PaymentMethodKey | null => {
  const contentValues = [
    section.key,
    section.content.provider,
    section.content.method,
    section.content.name,
    section.content.title,
  ]

  for (const value of contentValues) {
    if (typeof value !== "string") continue

    const normalized = normalize(value)
    if (normalized.includes("wavepay")) return PAYMENT_QR_SECTION_KEYS.WAVE_PAY
    if (normalized.includes("kpay") || normalized.includes("kbzpay")) {
      return PAYMENT_QR_SECTION_KEYS.KPAY
    }
  }

  return null
}

type PaymentMethodCardProps = {
  method: (typeof paymentMethods)[number]
  section: CmsSection | undefined
  onView: (section: CmsSection) => void
  onEdit: (section: CmsSection) => void
}

const PaymentMethodCard = ({
  method,
  section,
  onView,
  onEdit,
}: PaymentMethodCardProps) => {
  return (
    <div className="grid gap-4 px-5 py-5 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-center">
      <div className="flex min-w-0 items-center gap-3">
        <div
          className={`flex size-10 shrink-0 items-center justify-center rounded-lg text-sm font-semibold ${method.accent}`}
          aria-hidden="true"
        >
          {method.key === PAYMENT_QR_SECTION_KEYS.KPAY ? "K" : "W"}
        </div>
        <div className="min-w-0">
          <h3 className="font-medium">{method.title}</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {method.description}
          </p>
        </div>
      </div>

      <div className="flex flex-col items-center gap-2 sm:justify-self-center">
        <div className="flex size-20 items-center justify-center overflow-hidden rounded-lg border bg-white p-2">
          {section?.imageUrl ? (
            <img
              src={section.imageUrl}
              alt={`${method.title} payment QR code`}
              className="size-full object-contain"
            />
          ) : (
            <QrCode className="size-8 text-muted-foreground/50" />
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          {!section
            ? "Section not found"
            : !section.imageUrl
              ? "No image uploaded"
              : section.isVisible
                ? "Visible to customers"
                : "Hidden from customers"}
        </p>
      </div>

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={!section?.imageUrl}
          onClick={() => section && onView(section)}
        >
          <Eye />
          View
        </Button>
        <Button
          type="button"
          size="sm"
          disabled={!section}
          onClick={() => section && onEdit(section)}
        >
          <Pencil />
          Edit
        </Button>
      </div>
    </div>
  )
}

const PaymentQR = () => {
  const [viewingSection, setViewingSection] = useState<CmsSection | null>(null)
  const [editingSection, setEditingSection] = useState<CmsSection | null>(null)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  const {
    data: documents = [],
    isLoading: isDocumentsLoading,
    isError: isDocumentsError,
    refetch: refetchDocuments,
  } = useDocuments()

  const paymentDocument =
    documents.find(
      (document) => document.key === CMS_DOCUMENT_KEYS.PAYMENT_QR
    ) ?? documents.find((document) => normalize(document.title) === "paymentqr")

  const {
    data: sections = [],
    isLoading: isSectionsLoading,
    isError: isSectionsError,
    refetch: refetchSections,
  } = useDocumentSections(paymentDocument?.id)

  const updateSectionMutation = useUpdateSection(paymentDocument?.id ?? "")

  useEffect(() => {
    if (!previewUrl) return
    return () => URL.revokeObjectURL(previewUrl)
  }, [previewUrl])

  const closeEditor = () => {
    setEditingSection(null)
    setImageFile(null)
    setPreviewUrl(null)
  }

  const openEditor = (section: CmsSection) => {
    setImageFile(null)
    setPreviewUrl(null)
    setEditingSection(section)
  }

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return

    setImageFile(file)
    setPreviewUrl(URL.createObjectURL(file))
  }

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!editingSection || !imageFile) return

    try {
      await updateSectionMutation.mutateAsync({
        sectionId: editingSection.id,
        payload: {
          content: editingSection.content,
          image: imageFile,
        },
      })
      closeEditor()
    } catch (error) {
      console.error("Failed to update payment QR code:", error)
    }
  }

  const isLoading = isDocumentsLoading || isSectionsLoading
  const isError = isDocumentsError || isSectionsError
  const kpaySection = sections.find(
    (section) => getPaymentMethodKey(section) === PAYMENT_QR_SECTION_KEYS.KPAY
  )
  const wavePaySection = sections.find(
    (section) =>
      getPaymentMethodKey(section) === PAYMENT_QR_SECTION_KEYS.WAVE_PAY
  )

  return (
    <div className="space-y-6">
      <AboutPageHeader
        icon={QrCode}
        title="Payment QR Management"
        description="Manage the QR codes customers use for K Pay and Wave Pay manual payments."
      />

      {isLoading ? (
        <Card className="overflow-hidden">
          <div className="border-b p-5">
            <div className="h-5 w-36 animate-pulse rounded bg-muted" />
            <div className="mt-2 h-4 w-64 animate-pulse rounded bg-muted" />
          </div>
          {paymentMethods.map((method) => (
            <div
              key={method.key}
              className="flex items-center gap-4 border-b px-5 py-5 last:border-0"
            >
              <div className="size-10 animate-pulse rounded-lg bg-muted" />
              <div className="h-4 w-32 animate-pulse rounded bg-muted" />
            </div>
          ))}
        </Card>
      ) : isError ? (
        <Card className="p-6">
          <div className="flex flex-col items-start gap-3">
            <p className="text-sm text-destructive">
              Unable to load the Payment QR CMS content.
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                void refetchDocuments()
                void refetchSections()
              }}
            >
              Try again
            </Button>
          </div>
        </Card>
      ) : !paymentDocument ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            Payment QR document was not found. Create the{" "}
            <code className="rounded bg-muted px-1.5 py-0.5">payment-qr</code>{" "}
            CMS document to manage its payment methods.
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b p-5">
            <div>
              <h2 className="font-semibold">Payment methods</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                QR codes displayed during manual checkout.
              </p>
            </div>
            <span className="rounded-full border bg-muted/40 px-2.5 py-1 text-xs font-medium text-muted-foreground">
              2 methods
            </span>
          </div>
          <div className="divide-y">
            {paymentMethods.map((method) => (
              <PaymentMethodCard
                key={method.key}
                method={method}
                section={
                  method.key === PAYMENT_QR_SECTION_KEYS.KPAY
                    ? kpaySection
                    : wavePaySection
                }
                onView={setViewingSection}
                onEdit={openEditor}
              />
            ))}
          </div>
        </Card>
      )}

      <Dialog
        open={Boolean(viewingSection)}
        onOpenChange={(open) => {
          if (!open) setViewingSection(null)
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {viewingSection &&
              getPaymentMethodKey(viewingSection) ===
                PAYMENT_QR_SECTION_KEYS.WAVE_PAY
                ? "Wave Pay QR code"
                : "K Pay QR code"}
            </DialogTitle>
            <DialogDescription>
              Preview the QR code currently displayed to customers.
            </DialogDescription>
          </DialogHeader>
          {viewingSection?.imageUrl && (
            <div className="mx-auto flex aspect-square w-full max-w-sm items-center justify-center rounded-xl border bg-white p-5">
              <img
                src={viewingSection.imageUrl}
                alt="Payment QR code"
                className="size-full object-contain"
              />
            </div>
          )}
          <div className="flex justify-end border-t pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setViewingSection(null)}
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(editingSection)}
        onOpenChange={(open) => {
          if (!open && !updateSectionMutation.isPending) closeEditor()
        }}
      >
        <DialogContent className="max-h-screen scrollbar-none overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              Replace{" "}
              {editingSection &&
              getPaymentMethodKey(editingSection) ===
                PAYMENT_QR_SECTION_KEYS.WAVE_PAY
                ? "Wave Pay"
                : "K Pay"}{" "}
              QR code
            </DialogTitle>
            <DialogDescription>
              Upload a clear, square QR image. The existing code remains in
              place until you save the replacement.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-5">
            <div className="mx-auto flex aspect-square w-full max-w-80 items-center justify-center overflow-hidden rounded-xl border bg-white p-4">
              {previewUrl || editingSection?.imageUrl ? (
                <img
                  src={previewUrl ?? editingSection?.imageUrl ?? ""}
                  alt="Payment QR code preview"
                  className="size-full object-contain"
                />
              ) : (
                <div className="flex flex-col items-center gap-2 text-center text-muted-foreground">
                  <ImagePlus className="size-10 opacity-50" />
                  <p className="text-sm">No QR image uploaded yet</p>
                </div>
              )}
            </div>

            <label
              htmlFor="payment-qr-image"
              className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-medium transition-colors hover:bg-muted"
            >
              <Upload className="size-4" />
              {imageFile ? "Choose a different image" : "Choose QR image"}
              <Input
                id="payment-qr-image"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="sr-only"
                onChange={handleImageChange}
              />
            </label>
            <p className="text-xs text-muted-foreground">
              Supported formats: PNG, JPG, WEBP.
            </p>

            <div className="flex justify-end gap-3 border-t pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={closeEditor}
                disabled={updateSectionMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={!imageFile || updateSectionMutation.isPending}
              >
                {updateSectionMutation.isPending ? "Saving..." : "Save QR code"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default PaymentQR
