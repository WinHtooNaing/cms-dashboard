import { useEffect, useMemo, useState } from "react"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"

import { useTable, type SortingState } from "@tanstack/react-table"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { getApiErrorMessage } from "@/lib/api-error"
import { Edit, MoreHorizontal, Plus, Search, Trash2, X } from "lucide-react"

import { toast } from "sonner"
import { generateSlug } from "@/util/generate-slug"
import { useSearchParams } from "react-router-dom"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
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

import {
  getBrands,
  createBrand,
  updateBrand,
  deleteBrand,
  type GetBrandsParams,
  type CreateBrandPayload,
  type UpdateBrandPayload,
  type Brand,
} from "@/service/brand.service"

import { brandSchema, type BrandFormData } from "@/schemas/brandSchema"

import { columns, type BrandTableRowWithActions } from "./column"
import { features } from "./data-table-features"
import BrandTableSkeleton from "../skeletons/BrandTableSkeleton"

// --------------------------------------------------
// Constants
// --------------------------------------------------

const DEFAULT_PAGE_SIZE = 10

const DEFAULT_SORT_BY = "createdAt" as const

const DEFAULT_SORT_ORDER = "desc" as const

const ALLOWED_SORT_FIELDS = ["name", "createdAt", "updatedAt"] as const

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100]

const EMPTY_BRANDS: BrandTableRowWithActions[] = []

// --------------------------------------------------
// Helpers
// --------------------------------------------------

const mapBrandToTableRow = (brand: Brand): BrandTableRowWithActions => ({
  id: brand.id,
  name: brand.name,
  slug: brand.slug,
  description: brand.description,
  imageUrl: brand.imageUrl,
  isActive: brand.isActive,
  createdAt: brand.createdAt,
})

// --------------------------------------------------
// Component
// --------------------------------------------------

const BrandDataTable = () => {
  const [searchParams, setSearchParams] = useSearchParams()

  const queryClient = useQueryClient()

  // --------------------------------------------------
  // URL Parameters
  // --------------------------------------------------

  const page = Math.max(1, Math.floor(Number(searchParams.get("page")) || 1))

  const limit = Math.min(
    100,
    Math.max(
      1,
      Math.floor(Number(searchParams.get("limit")) || DEFAULT_PAGE_SIZE)
    )
  )

  const searchParam = searchParams.get("search") ?? ""

  // Validate sorting parameters from URL
  const rawSortBy = searchParams.get("sortBy")

  const sortBy: GetBrandsParams["sortBy"] = ALLOWED_SORT_FIELDS.includes(
    rawSortBy as (typeof ALLOWED_SORT_FIELDS)[number]
  )
    ? (rawSortBy as GetBrandsParams["sortBy"])
    : DEFAULT_SORT_BY

  const rawSortOrder = searchParams.get("sortOrder")

  const sortOrder: "asc" | "desc" =
    rawSortOrder === "asc" ? "asc" : DEFAULT_SORT_ORDER

  // --------------------------------------------------
  // Local States
  // --------------------------------------------------

  const [searchInput, setSearchInput] = useState(searchParam)

  const [dialogOpen, setDialogOpen] = useState(false)

  const [editingBrand, setEditingBrand] =
    useState<BrandTableRowWithActions | null>(null)

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)

  const [brandToDelete, setBrandToDelete] =
    useState<BrandTableRowWithActions | null>(null)

  // Keep the input synchronized with browser navigation
  useEffect(() => {
    setSearchInput(searchParam)
  }, [searchParam])

  // --------------------------------------------------
  // Sorting State
  // --------------------------------------------------

  const sorting: SortingState = useMemo(
    () => [
      {
        id: sortBy ?? "createdAt",
        desc: sortOrder === "desc",
      },
    ],
    [sortBy, sortOrder]
  )
  // --------------------------------------------------
  // URL Update Functions
  // --------------------------------------------------

  const updateSearchParams = (updates: Record<string, string | null>) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)

      Object.entries(updates).forEach(([key, value]) => {
        if (value === null || value === "") {
          next.delete(key)
        } else {
          next.set(key, value)
        }
      })

      return next
    })
  }

  // --------------------------------------------------
  // Search
  // --------------------------------------------------

  const applySearch = () => {
    const nextSearch = searchInput.trim().slice(0, 100)

    updateSearchParams({
      search: nextSearch || null,
      page: "1",
    })
  }

  const clearSearch = () => {
    setSearchInput("")

    updateSearchParams({
      search: null,
      page: "1",
    })
  }

  // --------------------------------------------------
  // Pagination
  // --------------------------------------------------

  const updatePage = (nextPage: number) => {
    if (nextPage < 1) return

    updateSearchParams({
      page: String(nextPage),
    })
  }

  const updateLimit = (nextLimit: number) => {
    updateSearchParams({
      limit: String(nextLimit),
      page: "1",
    })
  }

  // --------------------------------------------------
  // Sorting Handler
  // --------------------------------------------------

  const handleSortingChange = (
    updater: SortingState | ((old: SortingState) => SortingState)
  ) => {
    const nextSorting =
      typeof updater === "function" ? updater(sorting) : updater

    const selectedSort = nextSorting[0]

    // Reset to default sorting if no column is selected
    if (!selectedSort) {
      updateSearchParams({
        sortBy: DEFAULT_SORT_BY,
        sortOrder: DEFAULT_SORT_ORDER,
        page: "1",
      })

      return
    }

    // Only allow backend-supported sorting fields
    if (
      !ALLOWED_SORT_FIELDS.includes(
        selectedSort.id as (typeof ALLOWED_SORT_FIELDS)[number]
      )
    ) {
      return
    }

    updateSearchParams({
      sortBy: selectedSort.id,
      sortOrder: selectedSort.desc ? "desc" : "asc",
      page: "1",
    })
  }

  // --------------------------------------------------
  // API Parameters
  // --------------------------------------------------

  const params: GetBrandsParams = useMemo(
    () => ({
      page,
      limit,
      search: searchParam || undefined,
      sortBy,
      sortOrder,
    }),
    [page, limit, searchParam, sortBy, sortOrder]
  )

  // --------------------------------------------------
  // Fetch Brands
  // --------------------------------------------------

  const { data, isPending, isFetching, isError, error } = useQuery({
    queryKey: ["brands", params],

    queryFn: () => getBrands(params),

    placeholderData: (previousData) => previousData,
  })

  // Convert API brands into table rows
  const rows = useMemo(
    () => data?.items.map(mapBrandToTableRow) ?? EMPTY_BRANDS,
    [data]
  )

  const totalBrands = data?.pagination.total ?? 0

  const currentPage = data?.pagination.page ?? page

  const totalPages = data?.pagination.totalPages ?? 1

  const canGoNext = currentPage < totalPages

  // --------------------------------------------------
  // Table
  // --------------------------------------------------

  const table = useTable({
    features,

    data: rows,

    columns,

    state: {
      sorting,
    },

    onSortingChange: handleSortingChange,
  })

  // --------------------------------------------------
  // Form Setup
  // --------------------------------------------------

  const form = useForm<BrandFormData>({
    resolver: zodResolver(brandSchema),

    defaultValues: {
      name: "",
      slug: "",
      description: "",
    },
  })

  const brandName = form.watch("name")

  const { setValue } = form

  useEffect(() => {
    const slug = generateSlug(brandName)

    setValue("slug", slug, {
      shouldValidate: true,
    })
  }, [brandName, setValue])

  // --------------------------------------------------
  // Create Mutation
  // --------------------------------------------------

  const createMutation = useMutation({
    mutationFn: (payload: CreateBrandPayload) => createBrand(payload),

    onSuccess: () => {
      toast.success("Brand created successfully")

      queryClient.invalidateQueries({
        queryKey: ["brands"],
      })

      setDialogOpen(false)

      form.reset({
        name: "",
        slug: "",
        description: "",
      })
    },

    onError: (error) => {
      toast.error(getApiErrorMessage(error))
    },
  })

  // --------------------------------------------------
  // Update Mutation
  // --------------------------------------------------

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string
      payload: UpdateBrandPayload
    }) => updateBrand(id, payload),

    onSuccess: () => {
      toast.success("Brand updated successfully")

      queryClient.invalidateQueries({
        queryKey: ["brands"],
      })

      setDialogOpen(false)

      setEditingBrand(null)

      form.reset({
        name: "",
        slug: "",
        description: "",
      })
    },

    onError: (error) => {
      toast.error(getApiErrorMessage(error))
    },
  })

  // --------------------------------------------------
  // Delete Mutation
  // --------------------------------------------------

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteBrand(id),

    onSuccess: () => {
      toast.success("Brand deleted successfully")

      queryClient.invalidateQueries({
        queryKey: ["brands"],
      })

      setDeleteDialogOpen(false)

      setBrandToDelete(null)
    },

    onError: (error) => {
      toast.error(getApiErrorMessage(error))
    },
  })

  const handleOpenCreate = () => {
    setEditingBrand(null)

    form.reset({
      name: "",
      slug: "",
      description: "",
    })

    setDialogOpen(true)
  }

  const handleOpenEdit = (brand: BrandTableRowWithActions) => {
    setEditingBrand(brand)

    form.reset({
      name: brand.name,
      slug: brand.slug,
      description: brand.description ?? "",
    })

    setDialogOpen(true)
  }

  const handleDelete = (brand: BrandTableRowWithActions) => {
    setBrandToDelete(brand)

    setDeleteDialogOpen(true)
  }

  const confirmDelete = () => {
    if (brandToDelete) {
      deleteMutation.mutate(brandToDelete.id)
    }
  }

  // --------------------------------------------------
  // Form Submit
  // --------------------------------------------------

  const onSubmit = (data: BrandFormData) => {
    const payload: CreateBrandPayload = {
      name: data.name,
      slug: data.slug,
      description: data.description,
    }

    if (editingBrand) {
      updateMutation.mutate({
        id: editingBrand.id,
        payload,
      })
    } else {
      createMutation.mutate(payload)
    }
  }

  // --------------------------------------------------
  // Render
  // --------------------------------------------------

  return (
    <div className="space-y-4">
      {/* Toolbar */}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row">
          <Input
            placeholder="Search brand name..."
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                applySearch()
              }
            }}
            className="sm:max-w-sm lg:w-md"
          />

          <div className="flex gap-2">
            <Button onClick={applySearch}>
              <Search className="mr-1 size-4" />
              Search
            </Button>

            {searchParam && (
              <Button variant="outline" onClick={clearSearch}>
                <X className="mr-1 size-4" />
                Clear
              </Button>
            )}
          </div>
        </div>

        <Button onClick={handleOpenCreate}>
          <Plus className="mr-2 size-4" />
          Add Brand
        </Button>
      </div>

      {/* Table */}

      <div className="overflow-x-auto rounded-lg border">
        <Table>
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
              <BrandTableSkeleton columnCount={columns.length} rowCount={5} />
            ) : isError ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center text-destructive"
                >
                  {error instanceof Error
                    ? error.message
                    : "Failed to load brands."}
                </TableCell>
              </TableRow>
            ) : table.getRowModel().rows.length > 0 ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  className="cursor-pointer"
                  tabIndex={0}
                  role="button"
                  aria-label={`Edit brand ${row.original.name}`}
                  onClick={(event) => {
                    if ((event.target as HTMLElement).closest("button,[role='menuitem']")) return
                    handleOpenEdit(row.original)
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault()
                      handleOpenEdit(row.original)
                    }
                  }}
                >
                  {row.getAllCells().map((cell) =>
                    cell.column.id === "actions" ? (
                      <TableCell key={cell.id}>
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="size-4" />

                                <span className="sr-only">Open actions</span>
                              </Button>
                            }
                          />

                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() => handleOpenEdit(row.original)}
                            >
                              <Edit className="mr-2 size-4" />
                              Edit
                            </DropdownMenuItem>

                            <DropdownMenuSeparator />

                            <DropdownMenuItem
                              variant="destructive"
                              onClick={() => handleDelete(row.original)}
                            >
                              <Trash2 className="mr-2 size-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    ) : (
                      <TableCell key={cell.id}>
                        <table.FlexRender cell={cell} />
                      </TableCell>
                    )
                  )}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No brands found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}

      <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
        <div className="flex flex-col gap-1">
          <p className="text-sm text-muted-foreground">
            Showing {rows.length} of {totalBrands} brands
            {isFetching && <span className="ml-2">Updating...</span>}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Page Size */}

          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Rows per page</span>

            <select
              value={String(limit)}
              onChange={(event) => updateLimit(Number(event.target.value))}
              className="h-8 rounded-md border bg-background px-2 text-sm"
            >
              {PAGE_SIZE_OPTIONS.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </div>

          {/* Page Information */}

          <span className="text-sm text-muted-foreground">
            Page {currentPage} of {totalPages}
          </span>

          {/* Previous */}

          <Button
            variant="outline"
            size="sm"
            onClick={() => updatePage(currentPage - 1)}
            disabled={currentPage <= 1 || isFetching}
          >
            Previous
          </Button>

          {/* Next */}

          <Button
            variant="outline"
            size="sm"
            onClick={() => updatePage(currentPage + 1)}
            disabled={!canGoNext || isFetching}
          >
            Next
          </Button>
        </div>
      </div>

      {/* Create / Edit Dialog */}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingBrand ? "Edit Brand" : "Create Brand"}
            </DialogTitle>

            <DialogDescription>
              {editingBrand
                ? "Update the brand details below."
                : "Fill in the details to create a new brand."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Name */}

            <div className="space-y-2">
              <label htmlFor="name" className="text-sm font-medium">
                Name
              </label>

              <Input
                id="name"
                {...form.register("name")}
                placeholder="Enter brand name"
              />

              {form.formState.errors.name && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.name.message}
                </p>
              )}
            </div>

            {/* Slug */}
            <div className="space-y-2">
              <label htmlFor="slug" className="text-sm font-medium">
                Slug
              </label>

              <Input
                id="slug"
                {...form.register("slug")}
                readOnly
                placeholder="Automatically generated from brand name"
                className="bg-muted text-muted-foreground"
              />

              {form.formState.errors.slug && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.slug.message}
                </p>
              )}

              <p className="text-xs text-muted-foreground">
                This slug is automatically generated from the brand name.
              </p>
            </div>

            {/* Description */}

            <div className="space-y-2">
              <label htmlFor="description" className="text-sm font-medium">
                Description
              </label>

              <Textarea
                id="description"
                {...form.register("description")}
                placeholder="Enter description"
                rows={3}
              />

              {form.formState.errors.description && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.description.message}
                </p>
              )}
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                {createMutation.isPending || updateMutation.isPending
                  ? "Saving..."
                  : "Save"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Brand</DialogTitle>

            <DialogDescription>
              {brandToDelete
                ? `Are you sure you want to delete "${brandToDelete.name}"? This action cannot be undone.`
                : "Are you sure you want to delete this brand? This action cannot be undone."}
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
              disabled={deleteMutation.isPending}
            >
              Cancel
            </Button>

            <Button
              type="button"
              variant="destructive"
              onClick={confirmDelete}
              disabled={deleteMutation.isPending || !brandToDelete}
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default BrandDataTable
