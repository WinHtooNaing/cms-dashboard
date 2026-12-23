import CategoryDialog from "@/components/category/CategoryDialog"
import { Button } from "@/components/ui/button"
import type { Category as CategoryType } from "@/types/category"
import CategorySkeleton from "@/components/skeletons/CategorySkeleton"
import {
  getCategories,
  createCategory,
  deleteCategory,
  updateCategory,
} from "@/service/category.service"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
  PaginationLink,
} from "@/components/ui/pagination"

import { PageHeader } from "@/components/common/PageHeader"
import { Input } from "@/components/ui/input"
import { FolderTree, Pencil, Plus, Search, Trash2, X } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"
import axios from "axios"

const CategoryPage = () => {
  const [categories, setCategories] = useState<CategoryType[]>([])
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)

  const [selectedUpdateCategory, setSelectedUpdateCategory] =
    useState<CategoryType | null>(null)

  const [selectedDeleteCategory, setSelectedDeleteCategory] =
    useState<CategoryType | null>(null)
  const [isUpdateOpen, setIsUpdateOpen] = useState(false)

  const [isDeleting, setIsDeleting] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const [isCreateOpen, setIsCreateOpen] = useState(false)

  const [currentPage, setCurrentPage] = useState(1)
  const [search, setSearch] = useState("")

  const itemsPerPage = 8

  const filteredCategories = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return categories
    return categories.filter((c) => c.name.toLowerCase().includes(q))
  }, [categories, search])

  const totalPages = Math.ceil(filteredCategories.length / itemsPerPage)

  const startIndex = (currentPage - 1) * itemsPerPage

  const endIndex = startIndex + itemsPerPage

  const currentCategories = filteredCategories.slice(startIndex, endIndex)
  async function handleUpdateCategory(formData: FormData) {
    if (!selectedUpdateCategory) return

    try {
      await updateCategory(selectedUpdateCategory.id, formData)

      setIsUpdateOpen(false)
      setSelectedUpdateCategory(null)

      await fetchCategories()
    } catch (error) {
      console.error("Failed to update category:", error)
      throw error
    }
  }
  async function handleDeleteCategory() {
    if (!selectedDeleteCategory) return

    try {
      setIsDeleting(true)

      await deleteCategory(selectedDeleteCategory.id)

      setCategories((prev) =>
        prev.filter((category) => category.id !== selectedDeleteCategory.id)
      )

      toast.success("Category deleted successfully!")

      setIsDeleteOpen(false)
      setSelectedDeleteCategory(null)
    } catch (error) {
      console.error("Delete category error:", error)

      if (axios.isAxiosError(error)) {
        const message = error.response?.data?.message

        toast.error(
          Array.isArray(message)
            ? message.join(", ")
            : message || "Failed to delete category."
        )
      } else {
        toast.error("Something went wrong. Please try again.")
      }
    } finally {
      setIsDeleting(false)
    }
  }
  async function fetchCategories() {
    try {
      setIsLoading(true)
      setError(null)

      const data = await getCategories()

      setCategories(data)
    } catch (error) {
      console.error("Failed to fetch categories:", error)

      if (axios.isAxiosError(error)) {
        console.error("Status:", error.response?.status)
        console.error("Backend response:", error.response?.data)
      }

      setError(
        error instanceof Error ? error : new Error("Failed to fetch categories")
      )

      toast.error("Failed to load categories")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchCategories()
  }, [])

  async function handleCreateCategory(formData: FormData) {
    await createCategory(formData)

    setIsCreateOpen(false)

    setCurrentPage(1)

    await fetchCategories()
  }
  return (
    <div className="w-full space-y-6">
      <PageHeader
        eyebrow="E-commerce"
        icon={FolderTree}
        title="Categories"
        description="Organize your catalog into clear, browsable storefront categories."
        actions={
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger render={<Button />}>
              <Plus />
              Add category
            </DialogTrigger>

            <CategoryDialog mode="create" onSave={handleCreateCategory} />
          </Dialog>
        }
      />
      <Card className="gap-0 overflow-hidden rounded-2xl border border-border py-0 shadow-sm shadow-slate-950/5 ring-0">
        <CardHeader className="flex flex-col gap-3 border-b py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>All categories</CardTitle>
            <CardDescription>
              {filteredCategories.length} of {categories.length} categories in your catalog
            </CardDescription>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Filter categories..."
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
                setCurrentPage(1)
              }}
              className="h-9 pr-9 pl-9"
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch("")
                  setCurrentPage(1)
                }}
                aria-label="Clear category search"
                className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            )}
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {isLoading && <CategorySkeleton />}
          {!isLoading && error && (
            <div className="col-span-full flex flex-col items-center gap-3 py-12">
              <p className="text-sm text-destructive">{error.message}</p>

              <Button variant="outline" onClick={fetchCategories}>
                Try again
              </Button>
            </div>
          )}

          {!isLoading && !error && filteredCategories.length === 0 && (
            <div className="col-span-full py-12 text-center text-sm text-muted-foreground">
              {search ? "No categories match your search." : "No categories found."}
            </div>
          )}

          {!isLoading &&
            currentCategories.map((category) => (
              <Card key={category.id} className="overflow-hidden rounded-xl py-0 transition-all hover:border-primary/30 hover:shadow-md">
                {category.imageUrl ? (
                  <img
                    src={category.imageUrl}
                    alt={category.name}
                    className="aspect-4/3 w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-4/3 w-full items-center justify-center bg-muted text-sm text-muted-foreground">
                    No image available
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 p-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{category.name}</p>

                    <p className="text-xs text-muted-foreground">
                      {category.isActive ? "Active" : "Inactive"}
                    </p>
                  </div>

                  <div className="flex shrink-0 gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Update ${category.name}`}
                      onClick={() => {
                        setSelectedUpdateCategory(category)
                        setIsUpdateOpen(true)
                      }}
                    >
                      <Pencil />
                    </Button>

                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="text-destructive hover:text-destructive"
                      aria-label={`Delete ${category.name}`}
                      onClick={() => {
                        setSelectedDeleteCategory(category)
                        setIsDeleteOpen(true)
                      }}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
        </CardContent>

        {!isLoading && !error && totalPages > 1 && (
          <div className="flex justify-center pb-4">
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    onClick={() =>
                      setCurrentPage((prev) => Math.max(prev - 1, 1))
                    }
                    className={
                      currentPage === 1
                        ? "pointer-events-none opacity-50"
                        : "cursor-pointer"
                    }
                  />
                </PaginationItem>

                {Array.from(
                  { length: totalPages },
                  (_, index) => index + 1
                ).map((page) => (
                  <PaginationItem key={page}>
                    <PaginationLink
                      isActive={currentPage === page}
                      onClick={() => setCurrentPage(page)}
                      className="cursor-pointer"
                    >
                      {page}
                    </PaginationLink>
                  </PaginationItem>
                ))}

                <PaginationItem>
                  <PaginationNext
                    onClick={() =>
                      setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                    }
                    className={
                      currentPage === totalPages
                        ? "pointer-events-none opacity-50"
                        : "cursor-pointer"
                    }
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        )}
      </Card>
      <Dialog
        open={isDeleteOpen}
        onOpenChange={(open) => {
          setIsDeleteOpen(open)

          if (!open) {
            setSelectedDeleteCategory(null)
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Category</DialogTitle>

            <DialogDescription>
              Are you sure you want to delete{" "}
              <span className="font-semibold text-foreground">
                {selectedDeleteCategory?.name}
              </span>
              ?
              <br />
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsDeleteOpen(false)}
              disabled={isDeleting}
            >
              Cancel
            </Button>

            <Button
              variant="destructive"
              onClick={handleDeleteCategory}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog
        open={isUpdateOpen}
        onOpenChange={(open) => {
          setIsUpdateOpen(open)

          if (!open) {
            setSelectedUpdateCategory(null)
          }
        }}
      >
        {selectedUpdateCategory && (
          <CategoryDialog
            key={selectedUpdateCategory.id}
            mode="update"
            category={selectedUpdateCategory}
            onSave={handleUpdateCategory}
          />
        )}
      </Dialog>
    </div>
  )
}

export default CategoryPage
