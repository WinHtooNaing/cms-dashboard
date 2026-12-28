import { createColumnHelper } from "@tanstack/react-table"
import type { Product } from "@/types/product"
import {
  CircleCheck,
  CircleX,
  Eye,
  MoreHorizontal,
  PackagePlus,
  SlidersHorizontal,
  SquarePen,
} from "lucide-react"
import { useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Link } from "react-router-dom"
import { getApiErrorMessage } from "@/lib/api-error"
import {
  activateProduct,
  deactivateProduct,
} from "@/service/product.service"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Dialog } from "@/components/ui/dialog"

import ProductDialog from "./ProductDialog"
import StockInitializeDialog from "./StockInitializeDialog"
import StockAdjustmentDialog from "./StockAdjustmentDialog"

import { features } from "./product-table-features"
import DeleteDialog from "../deleteDialog/DeleteDialog"
function ProductActions({ product }: { product: Product }) {
  const queryClient = useQueryClient()
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isInitializeOpen, setIsInitializeOpen] = useState(false)
  const [isAdjustOpen, setIsAdjustOpen] = useState(false)
  const [deactivateOpen, setDeactivateOpen] = useState(false)
  const quantity = product.stock?.availableQuantity ?? 0

  const statusMutation = useMutation({
    mutationFn: (isActive: boolean) =>
      isActive ? activateProduct(product.id) : deactivateProduct(product.id),
    onSuccess: async (updatedProduct, isActive) => {
      toast.success(
        `Product ${isActive ? "activated" : "deactivated"} successfully`
      )
      queryClient.setQueryData(["product", product.id], updatedProduct)
      await queryClient.invalidateQueries({ queryKey: ["products"] })
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error))
    },
  })

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" size="icon" />}>
          <MoreHorizontal className="size-5" />
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuGroup>
            <DropdownMenuItem
              render={
                <Link to={`/products/${product.id}`}>
                  <Eye className="mr-2 size-4" />
                  View
                </Link>
              }
            />

            <DropdownMenuItem onClick={() => setIsEditOpen(true)}>
              <SquarePen className="mr-2 size-4" />
              Edit
            </DropdownMenuItem>
            {quantity <= 0 && (
              <DropdownMenuItem onClick={() => setIsInitializeOpen(true)}>
                <PackagePlus className="mr-2 size-4" />
                Initialize Stock
              </DropdownMenuItem>
            )}
            {quantity > 0 && (
              <DropdownMenuItem onClick={() => setIsAdjustOpen(true)}>
                <SlidersHorizontal className="mr-2 size-4" />
                Adjust Stock
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            {product.isActive ? (
              <DropdownMenuItem onClick={() => setDeactivateOpen(true)}>
                <CircleX className="mr-2 size-4" />
                Deactivate
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem
                disabled={statusMutation.isPending}
                onClick={() => statusMutation.mutate(true)}
              >
                <CircleCheck className="mr-2 size-4" />
                Activate
              </DropdownMenuItem>
            )}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <ProductDialog
          mode="update"
          product={product}
          onClose={() => setIsEditOpen(false)}
        />
      </Dialog>
      <Dialog open={isInitializeOpen} onOpenChange={setIsInitializeOpen}>
        <StockInitializeDialog
          product={product}
          onClose={() => setIsInitializeOpen(false)}
        />
      </Dialog>
      <Dialog open={isAdjustOpen} onOpenChange={setIsAdjustOpen}>
        <StockAdjustmentDialog
          product={product}
          onClose={() => setIsAdjustOpen(false)}
        />
      </Dialog>
      <DeleteDialog
        open={deactivateOpen}
        onOpenChange={setDeactivateOpen}
        title="Deactivate Product?"
        description={`Are you sure you want to deactivate "${product.name}"? It may no longer be available in the storefront.`}
        confirmText={
          statusMutation.isPending ? "Deactivating..." : "Deactivate"
        }
        onConfirm={() => statusMutation.mutate(false)}
      />
    </>
  )
}
const columnHelper = createColumnHelper<typeof features, Product>()

export const columns = columnHelper.columns([
  // Number
  columnHelper.display({
    id: "NO",
    header: () => <p>#</p>,
    cell: ({ row }) => <p>{row.index + 1}</p>,
    enableHiding: false,
  }),

  // Product Name
  columnHelper.accessor("name", {
    header: "Product Name",
    cell: ({ row }) => (
      <Link
        to={`/products/${row.original.id}`}
        className="font-semibold text-foreground transition-colors hover:text-primary hover:underline"
      >
        {row.original.name}
      </Link>
    ),
  }),

  // Description
  columnHelper.accessor("description", {
    header: "Description",
    cell: ({ row }) => (
      <div className="max-w-50 truncate" title={row.original.description}>
        {row.original.description}
      </div>
    ),
  }),

  // Category
  columnHelper.display({
    id: "category",
    header: "Category",
    cell: ({ row }) => <div>{row.original.category?.name ?? "Unknown"}</div>,
  }),

  {
    accessorKey: "brand",
    header: "Brand",
    cell: ({ row }) => {
      return row.original.brand?.name ?? "Unknown"
    },
  },

  // Price
  columnHelper.accessor("price", {
    header: "Price",
    cell: ({ row }) => (
      <div className="font-semibold tabular-nums">
        {Number(row.original.price).toLocaleString()} Ks
      </div>
    ),
  }),

  // Stock
  columnHelper.display({
    id: "stock",
    header: "Stock",
    cell: ({ row }) => {
      const quantity = row.original.stock?.availableQuantity ?? 0
      const tone =
        quantity === 0
          ? "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300"
          : quantity <= 10
            ? "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300"
            : "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300"

      return (
        <Badge variant="outline" className={`font-medium tabular-nums ${tone}`}>
          {quantity === 0
            ? "Out of stock"
            : quantity <= 10
              ? `Low: ${quantity}`
              : `${quantity} in stock`}
        </Badge>
      )
    },
  }),

  // Actions
  columnHelper.display({
    id: "actions",
    header: () => <p>Actions</p>,
    enableHiding: false,
    cell: ({ row }) => <ProductActions product={row.original} />,
  }),
])
