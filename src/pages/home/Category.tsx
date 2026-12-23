import { useCallback, useMemo } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { FolderTree } from "lucide-react"
import { toast } from "sonner"

import { PageHeader } from "@/components/common/PageHeader"
import { Card, CardContent } from "@/components/ui/card"
import { getCmsCategoryColumns } from "@/components/home/category/columns"
import { DataTable } from "@/components/home/category/data-table"
import {
  addCmsCategory,
  deleteCmsCategoryItem,
  getCmsCategory,
  type CmsCategoryItem,
} from "@/service/cms.category.service"
import { getCategories } from "@/service/category.service"
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import CmsCategoryTableSkeleton from "@/components/skeletons/CmsCategoryTableSkeleton"
import { HOME_SECTION_KEYS } from "@/constants/cms"
import { useHomeSection } from "@/hooks/cms/useHomeSection"

const getCategoryIdFromItem = (item: CmsCategoryItem): string | null => {
  const { content } = item
  if (!content) return null
  if (typeof content === "string") {
    try {
      const parsed = JSON.parse(content) as { category?: string }
      return parsed.category ?? null
    } catch {
      return null
    }
  }
  return content.category ?? null
}

const Category = () => {
  const {
    section,
    isLoading: isSectionLoading,
    isError: isSectionError,
    isMissing: isSectionMissing,
  } = useHomeSection(HOME_SECTION_KEYS.CATEGORY)
  const sectionId = section?.id
  const queryClient = useQueryClient()

  const {
    data: categories = [],
    isPending: isCategoriesPending,
    isError: isCategoriesError,
  } = useQuery({
    queryKey: ["cms-category-options"],
    queryFn: getCategories,
  })

  const {
    data: categoryData,
    isPending: isItemsPending,
    isError: isItemsError,
  } = useQuery({
    queryKey: ["cms-category-items", sectionId],
    queryFn: () => {
      if (!sectionId) throw new Error("Home category section was not found.")
      return getCmsCategory(sectionId)
    },
    enabled: Boolean(sectionId),
  })

  const items = useMemo(() => categoryData?.data ?? [], [categoryData])
  const itemByCategoryId = useMemo(() => {
    const map = new Map<string, CmsCategoryItem>()
    for (const item of items) {
      const categoryId = getCategoryIdFromItem(item)
      if (categoryId) map.set(categoryId, item)
    }
    return map
  }, [items])
  const selectedCategoryIds = useMemo(
    () => new Set(itemByCategoryId.keys()),
    [itemByCategoryId]
  )

  const addMutation = useMutation({
    mutationFn: async (categoryId: string) => {
      if (!sectionId) throw new Error("Home category section was not found.")
      const maxPosition = items.reduce(
        (max, item) => Math.max(max, Number(item.position) || 0),
        0
      )
      const formData = new FormData()
      formData.append("position", String(maxPosition + 1))
      formData.append("content", JSON.stringify({ category: categoryId }))
      return addCmsCategory(sectionId, formData)
    },
    onSuccess: () => {
      toast.success("Home page categories updated")
      queryClient.invalidateQueries({
        queryKey: ["cms-category-items", sectionId],
      })
    },
    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to add home page category"
      )
    },
  })

  const removeMutation = useMutation({
    mutationFn: async (categoryId: string) => {
      const item = itemByCategoryId.get(categoryId)
      if (!item) throw new Error("Home page category item not found.")
      return deleteCmsCategoryItem(item.id)
    },
    onSuccess: () => {
      toast.success("Home page categories updated")
      queryClient.invalidateQueries({
        queryKey: ["cms-category-items", sectionId],
      })
    },
    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to remove home page category"
      )
    },
  })

  const isBusy = addMutation.isPending || removeMutation.isPending
  const handleToggle = useCallback(
    (categoryId: string, checked: boolean) => {
      if (checked) {
        if (itemByCategoryId.has(categoryId)) return
        addMutation.mutate(categoryId)
      } else {
        if (!itemByCategoryId.has(categoryId)) return
        removeMutation.mutate(categoryId)
      }
    },
    [itemByCategoryId, addMutation, removeMutation]
  )

  const columns = useMemo(
    () => getCmsCategoryColumns(selectedCategoryIds, handleToggle, isBusy),
    [selectedCategoryIds, handleToggle, isBusy]
  )

  const isPending =
    isSectionLoading ||
    isCategoriesPending ||
    (!isSectionMissing && isItemsPending)
  const hasError =
    isSectionError || isSectionMissing || isCategoriesError || isItemsError

  return (
    <div className="w-full space-y-6">
      <PageHeader
        eyebrow="Content Management"
        icon={FolderTree}
        title="Home Page Categories"
        description="Choose which catalog categories appear in your storefront homepage showcase."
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
                  <CmsCategoryTableSkeleton rowCount={5} />
                </TableBody>
              </Table>
            </div>
          ) : hasError ? (
            <div className="rounded-xl border p-6 text-center text-sm text-destructive">
              Failed to load home page categories.
            </div>
          ) : (
            <DataTable columns={columns} data={categories} />
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default Category
