import { useState, useEffect, useMemo, useCallback } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"

import {
  Plus,
  Search,
  SlidersHorizontal,
  RotateCcw,
  ChevronDown,
  Package,
  X,
} from "lucide-react"

import { useQuery } from "@tanstack/react-query"

import {
  columnVisibilityFeature,
  rowSelectionFeature,
  rowSortingFeature,
  tableFeatures,
  useTable,
  type ColumnVisibilityState,
  type SortingState,
} from "@tanstack/react-table"

import { getCategories } from "@/service/category.service"
import { getBrands } from "@/service/brand.service"
import { getProducts } from "@/service/product.service"

import type { Product } from "@/types/product"

import { PageHeader } from "@/components/common/PageHeader"
import ProductTableSkeleton from "@/components/skeletons/ProductTableSkeleton"
import ProductDialog from "@/components/products/ProductDialog"

import { columns } from "./columns"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Dialog } from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const features = tableFeatures({
  columnVisibilityFeature,
  rowSelectionFeature,
  rowSortingFeature,
})

const PAGE_SIZES = [8, 10, 20, 50, 100]
const SORT_OPTIONS = [
  { label: "Newest first", value: "createdAt-desc" },
  { label: "Oldest first", value: "createdAt-asc" },
  { label: "Name: A to Z", value: "name-asc" },
  { label: "Name: Z to A", value: "name-desc" },
  { label: "Price: Low to High", value: "price-asc" },
  { label: "Price: High to Low", value: "price-desc" },
] as const

// Normalize category/brand API responses.
// Supports either an array or an object containing items.
interface FilterOption {
  id: string
  name: string
}

function getFilterOptions(response: unknown): FilterOption[] {
  if (!response) return []

  const result = response as {
    items?: FilterOption[]
    data?: {
      items?: FilterOption[]
    }
  }

  const items = Array.isArray(response)
    ? response
    : (result.items ?? result.data?.items ?? [])

  return items.map((item) => ({
    id: item.id,
    name: item.name,
  }))
}

export default function ProductTable() {
  const navigate = useNavigate()
  // Dialog states
  const [open, setOpen] = useState(false)
  const [dialogMode, setDialogMode] = useState<"create" | "update">("create")
  const [selectedProduct, setSelectedProduct] = useState<Product | undefined>()

  // Table states
  const [columnVisibility, setColumnVisibility] =
    useState<ColumnVisibilityState>({})
  const [rowSelection, setRowSelection] = useState({})

  // URL parameters
  const [searchParams, setSearchParams] = useSearchParams()
  const page = Math.max(1, Number(searchParams.get("page")) || 1)
  const requestedLimit = Number(searchParams.get("limit")) || 8
  const limit = PAGE_SIZES.includes(requestedLimit) ? requestedLimit : 8
  const searchValue = searchParams.get("search") ?? ""
  const categoryId = searchParams.get("categoryId") ?? ""
  const brandId = searchParams.get("brandId") ?? ""
  const hasDiscount = searchParams.get("hasDiscount") ?? ""
  const isActive = searchParams.get("isActive") ?? ""

  const minPrice = searchParams.get("minPrice") ?? ""

  const maxPrice = searchParams.get("maxPrice") ?? ""

  const sortBy = searchParams.get("sortBy") ?? ""

  const sortOrder = searchParams.get("sortOrder") ?? "desc"
  const [filtersOpen, setFiltersOpen] = useState(false)
  // Local input states
  const [search, setSearch] = useState(searchValue)
  const activeFilterCount = [
    categoryId,
    brandId,
    hasDiscount,
    isActive,
    minPrice,
    maxPrice,
  ].filter(Boolean).length
  const [minPriceInput, setMinPriceInput] = useState(minPrice)

  const [maxPriceInput, setMaxPriceInput] = useState(maxPrice)

  // Sorting state is synchronized with URL parameters.
  const sorting: SortingState = sortBy
    ? [
        {
          id: sortBy,
          desc: sortOrder === "desc",
        },
      ]
    : []

  // --------------------------------------------------
  // URL HELPERS
  // --------------------------------------------------

  const updateParams = useCallback(
    (updates: Record<string, string | undefined>) => {
      setSearchParams((prev) => {
        const params = new URLSearchParams(prev)

        Object.entries(updates).forEach(([key, value]) => {
          if (value === undefined || value === "") {
            params.delete(key)
          } else {
            params.set(key, value)
          }
        })

        return params
      })
    },
    [setSearchParams]
  )

  const updateFilter = (key: string, value: string) => {
    updateParams({
      [key]: value,
      page: "1",
    })
  }

  const setPage = (newPage: number) => {
    updateParams({
      page: String(Math.max(1, newPage)),
    })
  }

  // --------------------------------------------------
  // SEARCH DEBOUNCE
  // --------------------------------------------------

  useEffect(() => {
    const timer = setTimeout(() => {
      if (search !== searchValue) {
        updateParams({
          search: search,
          page: "1",
        })
      }
    }, 400)

    return () => clearTimeout(timer)

    // searchValue is intentionally included to synchronize browser navigation.
  }, [search, searchValue, updateParams])

  // Keep draft filter inputs in sync when browser history changes the URL.
  useEffect(() => {
    const syncInputsFromUrl = () => {
      const params = new URLSearchParams(window.location.search)

      setSearch(params.get("search") ?? "")
      setMinPriceInput(params.get("minPrice") ?? "")
      setMaxPriceInput(params.get("maxPrice") ?? "")
    }

    window.addEventListener("popstate", syncInputsFromUrl)
    return () => window.removeEventListener("popstate", syncInputsFromUrl)
  }, [])

  // --------------------------------------------------
  // CATEGORY QUERY
  // --------------------------------------------------

  const { data: categoryData } = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
    staleTime: 5 * 60 * 1000,
  })

  const categories = useMemo(
    () => getFilterOptions(categoryData),
    [categoryData]
  )

  // --------------------------------------------------
  // BRAND QUERY
  // --------------------------------------------------

  const { data: brandData } = useQuery({
    queryKey: ["brands"],
    queryFn: () => getBrands(),
    staleTime: 5 * 60 * 1000,
  })

  const brands = useMemo(() => getFilterOptions(brandData), [brandData])

  // --------------------------------------------------
  // PRODUCT QUERY
  // --------------------------------------------------

  const { data, isPending, isError, error, isFetching } = useQuery({
    queryKey: [
      "products",
      page,
      limit,
      searchValue,
      categoryId,
      brandId,
      hasDiscount,
      isActive,
      minPrice,
      maxPrice,
      sortBy,
      sortOrder,
    ],

    queryFn: () =>
      getProducts({
        page,
        limit,

        search: searchValue || undefined,

        categoryId: categoryId || undefined,

        brandId: brandId || undefined,

        hasDiscount: hasDiscount === "" ? undefined : hasDiscount === "true",

        isActive: isActive === "" ? undefined : isActive === "true",

        minPrice: minPrice ? Number(minPrice) : undefined,

        maxPrice: maxPrice ? Number(maxPrice) : undefined,

        sortBy: sortBy || "createdAt",

        sortOrder: sortOrder === "asc" ? "asc" : "desc",
      }),

    placeholderData: (previousData) => previousData,
  })

  const products: Product[] = useMemo(() => {
    return data?.items ?? []
  }, [data?.items])

  const pagination = data?.pagination

  // --------------------------------------------------
  // TABLE
  // --------------------------------------------------

  const table = useTable({
    features,
    data: products,
    columns,

    onSortingChange: (updater) => {
      const nextSorting =
        typeof updater === "function" ? updater(sorting) : updater

      const next = nextSorting[0]

      updateParams({
        sortBy: next?.id,
        sortOrder: next ? (next.desc ? "desc" : "asc") : undefined,
        page: "1",
      })
    },

    onColumnVisibilityChange: setColumnVisibility,

    onRowSelectionChange: setRowSelection,

    state: {
      sorting,
      columnVisibility,
      rowSelection,
    },
  })

  // --------------------------------------------------
  // DIALOG HANDLERS
  // --------------------------------------------------

  const handleCreate = () => {
    setSelectedProduct(undefined)
    setDialogMode("create")
    setOpen(true)
  }

  // --------------------------------------------------
  // PRICE FILTER HANDLER
  // --------------------------------------------------

  const applyPriceFilter = (): boolean => {
    const min = minPriceInput.trim()
    const max = maxPriceInput.trim()

    if (
      (min && (!Number.isFinite(Number(min)) || Number(min) < 0)) ||
      (max && (!Number.isFinite(Number(max)) || Number(max) < 0))
    ) {
      return false
    }

    if (min && max && Number(min) > Number(max)) {
      return false
    }

    updateParams({
      minPrice: min || undefined,
      maxPrice: max || undefined,
      page: "1",
    })

    return true
  }

  // --------------------------------------------------
  // RESET FILTERS
  // --------------------------------------------------

  const resetFilters = () => {
    setSearch("")
    setMinPriceInput("")
    setMaxPriceInput("")

    updateParams({
      search: undefined,
      categoryId: undefined,
      brandId: undefined,
      hasDiscount: undefined,
      isActive: undefined,
      minPrice: undefined,
      maxPrice: undefined,
      sortBy: undefined,
      sortOrder: undefined,
      page: "1",
    })
  }

  const hasActiveFilters =
    !!searchValue ||
    !!categoryId ||
    !!brandId ||
    !!hasDiscount ||
    !!isActive ||
    !!minPrice ||
    !!maxPrice

  const total = pagination?.total ?? 0

  const currentPage = pagination?.page ?? page

  const totalPages = pagination?.totalPages ?? 1

  const startItem = total === 0 ? 0 : (currentPage - 1) * limit + 1

  const endItem = Math.min(currentPage * limit, total)

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <div className="w-full min-w-0 space-y-6">
      <PageHeader
        eyebrow="E-commerce"
        icon={Package}
        title="Products"
        description="Manage your product catalog, pricing, discounts, and live stock levels."
        actions={
          <Button onClick={handleCreate}>
            <Plus className="mr-1.5 size-4" />
            Add Product
          </Button>
        }
      />

      <Card className="gap-0 overflow-hidden rounded-2xl border border-border py-0 shadow-sm shadow-slate-950/5 ring-0">
        <CardContent className="space-y-4 p-5">
          {/* MAIN TOOLBAR */}
          <div className="flex flex-col gap-2 rounded-xl border border-border bg-muted/20 p-2 sm:flex-row sm:items-center">
            {/* SEARCH */}
            <div className="relative min-w-0 flex-1">
              <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

              <Input
                placeholder="Search by product name..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="h-9 border-0 bg-transparent pl-9 shadow-none focus-visible:ring-0"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear product search"
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:border-l sm:border-border sm:pl-2">
              {/* FILTER BUTTON */}
              <Button
                variant={
                  filtersOpen || activeFilterCount > 0 ? "secondary" : "outline"
                }
                size="sm"
                onClick={() => setFiltersOpen((prev) => !prev)}
                className="h-9"
              >
                <SlidersHorizontal className="mr-1.5 size-4" />
                Filters
                {activeFilterCount > 0 && (
                  <span className="ml-1.5 flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
                    {activeFilterCount}
                  </span>
                )}
              </Button>

              {/* SORTING */}
              <Select
                items={SORT_OPTIONS}
                value={`${sortBy || "createdAt"}-${sortOrder}`}
                onValueChange={(value) => {
                  if (!value) return
                  const [field, direction] = value.split("-")
                  updateParams({
                    sortBy: field,
                    sortOrder: direction,
                    page: "1",
                  })
                }}
              >
                <SelectTrigger className="h-9 w-44 bg-card text-xs">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  {SORT_OPTIONS.map(({ label, value }) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* COLUMN VISIBILITY */}
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={<Button variant="outline" size="sm" className="h-9" />}
                >
                  Columns
                  <ChevronDown className="ml-1.5 size-3.5" />
                </DropdownMenuTrigger>

                <DropdownMenuContent align="end" className="w-44">
                  <DropdownMenuGroup>
                    {table
                      .getAllColumns()
                      .filter((column) => column.getCanHide())
                      .map((column) => (
                        <DropdownMenuCheckboxItem
                          key={column.id}
                          className="capitalize"
                          checked={column.getIsVisible()}
                          onCheckedChange={(value) =>
                            column.toggleVisibility(!!value)
                          }
                        >
                          {column.id}
                        </DropdownMenuCheckboxItem>
                      ))}
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {/* EXPANDABLE FILTER PANEL */}
          {filtersOpen && (
            <div className="rounded-xl border border-border bg-muted/20 p-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {/* CATEGORY */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">
                    Category
                  </label>

                  <Select
                    value={categoryId || "ALL"}
                    onValueChange={(value) => {
                      if (value === null) return
                      updateFilter("categoryId", value === "ALL" ? "" : value)
                    }}
                  >
                    <SelectTrigger className="h-9 w-full bg-card">
                      <SelectValue placeholder="All Categories" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All Categories</SelectItem>
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* BRAND */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">
                    Brand
                  </label>

                  <Select
                    value={brandId || "ALL"}
                    onValueChange={(value) => {
                      if (value === null) return
                      updateFilter("brandId", value === "ALL" ? "" : value)
                    }}
                  >
                    <SelectTrigger className="h-9 w-full bg-card">
                      <SelectValue placeholder="All Brands" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All Brands</SelectItem>
                      {brands.map((brand) => (
                        <SelectItem key={brand.id} value={brand.id}>
                          {brand.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* DISCOUNT */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">
                    Discount
                  </label>

                  <Select
                    value={hasDiscount || "ALL"}
                    onValueChange={(value) => {
                      if (value === null) return
                      updateFilter("hasDiscount", value === "ALL" ? "" : value)
                    }}
                  >
                    <SelectTrigger className="h-9 w-full bg-card">
                      <SelectValue placeholder="All Products" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All Products</SelectItem>
                      <SelectItem value="true">Discounted</SelectItem>
                      <SelectItem value="false">No Discount</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* PRODUCT STATUS */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">
                    Product Status
                  </label>

                  <Select
                    value={isActive || "ALL"}
                    onValueChange={(value) => {
                      if (value === null) return
                      updateFilter("isActive", value === "ALL" ? "" : value)
                    }}
                  >
                    <SelectTrigger className="h-9 w-full bg-card">
                      <SelectValue placeholder="All statuses" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All statuses</SelectItem>
                      <SelectItem value="true">Active</SelectItem>
                      <SelectItem value="false">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* MIN PRICE */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">
                    Minimum Price
                  </label>

                  <Input
                    type="number"
                    min="0"
                    placeholder="Minimum"
                    value={minPriceInput}
                    onChange={(event) => setMinPriceInput(event.target.value)}
                    className="h-9 bg-card"
                  />
                </div>

                {/* MAX PRICE */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">
                    Maximum Price
                  </label>

                  <Input
                    type="number"
                    min="0"
                    placeholder="Maximum"
                    value={maxPriceInput}
                    onChange={(event) => setMaxPriceInput(event.target.value)}
                    className="h-9 bg-card"
                  />
                </div>
              </div>

              {/* FILTER ACTIONS */}
              <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                <Button variant="ghost" size="sm" onClick={resetFilters}>
                  <RotateCcw className="mr-1.5 size-3.5" />
                  Reset filters
                </Button>

                <Button
                  size="sm"
                  onClick={() => {
                    if (applyPriceFilter()) {
                      setFiltersOpen(false)
                    }
                  }}
                >
                  Apply filters
                </Button>
              </div>
            </div>
          )}

          {/* ACTIVE FILTER SUMMARY */}
          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-medium text-muted-foreground">Active:</span>

              {searchValue && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("")
                    updateFilter("search", "")
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/50 px-2.5 py-1 font-medium hover:bg-muted"
                >
                  Search: &ldquo;{searchValue}&rdquo;
                  <X className="size-3 text-muted-foreground" />
                </button>
              )}

              {categoryId && (
                <button
                  type="button"
                  onClick={() => updateFilter("categoryId", "")}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/50 px-2.5 py-1 font-medium hover:bg-muted"
                >
                  {categories.find((item) => item.id === categoryId)?.name ??
                    "Category"}
                  <X className="size-3 text-muted-foreground" />
                </button>
              )}

              {brandId && (
                <button
                  type="button"
                  onClick={() => updateFilter("brandId", "")}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/50 px-2.5 py-1 font-medium hover:bg-muted"
                >
                  {brands.find((item) => item.id === brandId)?.name ?? "Brand"}
                  <X className="size-3 text-muted-foreground" />
                </button>
              )}

              {hasDiscount && (
                <button
                  type="button"
                  onClick={() => updateFilter("hasDiscount", "")}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/50 px-2.5 py-1 font-medium hover:bg-muted"
                >
                  {hasDiscount === "true" ? "Discounted" : "No Discount"}
                  <X className="size-3 text-muted-foreground" />
                </button>
              )}

              {isActive && (
                <button
                  type="button"
                  onClick={() => updateFilter("isActive", "")}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/50 px-2.5 py-1 font-medium hover:bg-muted"
                >
                  {isActive === "true" ? "Active products" : "Inactive products"}
                  <X className="size-3 text-muted-foreground" />
                </button>
              )}

              {(minPrice || maxPrice) && (
                <button
                  type="button"
                  onClick={() => {
                    setMinPriceInput("")
                    setMaxPriceInput("")
                    updateParams({ minPrice: undefined, maxPrice: undefined, page: "1" })
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/50 px-2.5 py-1 font-medium hover:bg-muted"
                >
                  Price: {minPrice || "0"} – {maxPrice || "Any"}
                  <X className="size-3 text-muted-foreground" />
                </button>
              )}

              <button
                type="button"
                onClick={resetFilters}
                className="ml-1 font-medium text-primary underline-offset-4 hover:underline"
              >
                Clear all
              </button>
            </div>
          )}

          {/* TABLE */}
          <div className="w-full max-w-full min-w-0 overflow-hidden rounded-xl border border-border">
            <div className="w-full overflow-x-auto">
              <Table className="min-w-300">
                <TableHeader>
                  {table.getHeaderGroups().map((headerGroup) => (
                    <TableRow key={headerGroup.id}>
                      {headerGroup.headers.map((header) => (
                        <TableHead key={header.id}>
                          {header.isPlaceholder ? null : (
                            <table.FlexRender header={header} />
                          )}
                        </TableHead>
                      ))}
                    </TableRow>
                  ))}
                </TableHeader>

                <TableBody>
                  {isPending ? (
                    <ProductTableSkeleton rowCount={limit} />
                  ) : isError ? (
                    <TableRow>
                      <TableCell
                        colSpan={table.getVisibleLeafColumns().length}
                        className="h-32 text-center"
                      >
                        <div className="space-y-1">
                          <p className="font-medium text-destructive">
                            Failed to load products
                          </p>

                          <p className="text-sm text-muted-foreground">
                            {error instanceof Error
                              ? error.message
                              : "Something went wrong."}
                          </p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : products.length > 0 ? (
                    table.getRowModel().rows.map((row) => (
                      <TableRow
                        key={row.id}
                        className="cursor-pointer"
                        tabIndex={0}
                        role="link"
                        aria-label={`View product ${row.original.name}`}
                        onClick={(event) => {
                          if ((event.target as HTMLElement).closest("button,a,[role='menuitem']")) return
                          navigate(`/products/${row.original.id}`)
                        }}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault()
                            navigate(`/products/${row.original.id}`)
                          }
                        }}
                      >
                        {row.getVisibleCells().map((cell) => (
                          <TableCell key={cell.id}>
                            <table.FlexRender cell={cell} />
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={table.getVisibleLeafColumns().length}
                        className="h-32 text-center"
                      >
                        <div className="space-y-1">
                          <p className="font-medium">No products found</p>

                          <p className="text-sm text-muted-foreground">
                            Try changing your search or filters.
                          </p>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>

            {/* PAGINATION */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border bg-muted/20 px-4 py-3.5">
              {/* RESULTS */}
              <div className="text-sm text-muted-foreground tabular-nums">
                Showing {startItem}–{endItem} of {total} products
                {isFetching && <span className="ml-2 text-primary">Updating...</span>}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {/* PAGE SIZE */}
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">
                    Rows per page
                  </span>

                  <Select
                    value={String(limit)}
                    onValueChange={(value) => {
                      if (!value) return
                      updateParams({
                        limit: value,
                        page: "1",
                      })
                    }}
                  >
                    <SelectTrigger className="h-8 w-20 bg-card text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PAGE_SIZES.map((size) => (
                        <SelectItem key={size} value={String(size)}>
                          {size}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* PAGE NUMBER */}
                <span className="text-sm text-muted-foreground tabular-nums">
                  Page {currentPage} of {totalPages}
                </span>

                {/* PREVIOUS */}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(page - 1)}
                  disabled={page <= 1 || isFetching}
                >
                  Previous
                </Button>

                {/* NEXT */}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(page + 1)}
                  disabled={page >= totalPages || isFetching}
                >
                  Next
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* PRODUCT DIALOG */}
      <Dialog open={open} onOpenChange={setOpen}>
        <ProductDialog
          mode={dialogMode}
          product={selectedProduct}
          onClose={() => setOpen(false)}
        />
      </Dialog>
    </div>
  )
}
