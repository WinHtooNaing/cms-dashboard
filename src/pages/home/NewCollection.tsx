import { useCallback, useMemo } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Sparkles } from "lucide-react"
import { toast } from "sonner"

import { PageHeader } from "@/components/common/PageHeader"
import { Card, CardContent } from "@/components/ui/card"
import { getNewCollectionColumns } from "@/components/home/new-collection/columns"
import { DataTable } from "@/components/home/new-collection/data-table"
import {
  addNewCollection,
  deleteNewCollectionItem,
  getNewCollection,
  getNewCollectionProduct,
  type NewCollectionItem,
} from "@/service/new-collection.service"
import NewCollectionTableSkeleton from "@/components/skeletons/NewCollectionTableSkeleton"

import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { Product } from "@/types/product"
import { HOME_SECTION_KEYS } from "@/constants/cms"
import { useHomeSection } from "@/hooks/cms/useHomeSection"

const getProductIdFromItem = (item: NewCollectionItem): string | null => {
  const content = item.content
  if (!content) return null
  if (typeof content === "string") {
    try {
      const parsed = JSON.parse(content) as { productId?: string }
      return parsed.productId ?? null
    } catch {
      return null
    }
  }
  return content.productId ?? null
}

const NewCollection = () => {
  const {
    section,
    isLoading: isSectionLoading,
    isError: isSectionError,
    isMissing: isSectionMissing,
  } = useHomeSection(HOME_SECTION_KEYS.COLLECTION)
  const sectionId = section?.id
  const queryClient = useQueryClient()

  const { data: productsData, isPending: isProductsPending } = useQuery({
    queryKey: ["new-collection-products"],
    queryFn: getNewCollectionProduct,
  })

  const {
    data: collectionData,
    isPending: isCollectionPending,
    isError: isCollectionError,
  } = useQuery({
    queryKey: ["new-collection-items", sectionId],
    queryFn: () => {
      if (!sectionId) throw new Error("Home collection section was not found.")
      return getNewCollection(sectionId)
    },
    enabled: Boolean(sectionId),
  })

  const products: Product[] = useMemo(
    () => productsData?.items ?? [],
    [productsData]
  )
  const items = useMemo(() => collectionData?.data ?? [], [collectionData])

  const itemByProductId = useMemo(() => {
    const map = new Map<string, NewCollectionItem>()
    for (const item of items) {
      const productId = getProductIdFromItem(item)
      if (productId) map.set(productId, item)
    }
    return map
  }, [items])

  const selectedProductIds = useMemo(
    () => new Set(itemByProductId.keys()),
    [itemByProductId]
  )

  const addMutation = useMutation({
    mutationFn: async (productId: string) => {
      if (!sectionId) {
        throw new Error("Home collection section was not found.")
      }
      const maxPosition = items.reduce(
        (max, item) => Math.max(max, Number(item.position) || 0),
        0
      )
      const formData = new FormData()
      formData.append("position", String(maxPosition + 1))
      formData.append("content", JSON.stringify({ productId }))
      return addNewCollection(sectionId, formData)
    },
    onSuccess: () => {
      toast.success("New collection updated")
      queryClient.invalidateQueries({
        queryKey: ["new-collection-items", sectionId],
      })
    },
    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to add to new collection"
      )
    },
  })

  const removeMutation = useMutation({
    mutationFn: async (productId: string) => {
      const item = itemByProductId.get(productId)
      if (!item) throw new Error("New collection item not found.")
      return deleteNewCollectionItem(item.id)
    },
    onSuccess: () => {
      toast.success("New collection updated")
      queryClient.invalidateQueries({
        queryKey: ["new-collection-items", sectionId],
      })
    },
    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to remove from new collection"
      )
    },
  })

  const isBusy = addMutation.isPending || removeMutation.isPending

  const handleToggle = useCallback(
    (productId: string, checked: boolean) => {
      if (!sectionId) {
        toast.error("Home collection section was not found.")
        return
      }
      if (checked) {
        if (itemByProductId.has(productId)) return
        addMutation.mutate(productId)
      } else {
        if (!itemByProductId.has(productId)) return
        removeMutation.mutate(productId)
      }
    },
    [itemByProductId, addMutation, removeMutation, sectionId]
  )

  const columns = useMemo(
    () => getNewCollectionColumns(selectedProductIds, handleToggle, isBusy),
    [selectedProductIds, handleToggle, isBusy]
  )

  const isPending =
    isSectionLoading ||
    isProductsPending ||
    (!isSectionMissing && isCollectionPending)
  const isError = isSectionError || isSectionMissing || isCollectionError

  return (
    <div className="w-full space-y-6">
      <PageHeader
        eyebrow="Content Management"
        icon={Sparkles}
        title="New Collections"
        description="Select featured products to highlight in your storefront New Collection section."
      />
      <Card className="gap-0 overflow-hidden rounded-2xl border border-border py-0 shadow-sm shadow-slate-950/5 ring-0">
        <CardContent className="p-5">
          {isPending ? (
            <div className="overflow-hidden rounded-xl border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Image</TableHead>
                    <TableHead>Select</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  <NewCollectionTableSkeleton rowCount={5} />
                </TableBody>
              </Table>
            </div>
          ) : isError ? (
            <div className="rounded-xl border p-6 text-center text-sm text-destructive">
              Unable to load the home collection CMS section.
            </div>
          ) : (
            <DataTable columns={columns} data={products} />
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default NewCollection
