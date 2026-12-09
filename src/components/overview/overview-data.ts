import {
  Package,
  ShoppingBag,
  UsersRound,
  Wallet,
} from "lucide-react"

export const metrics = [
  {
    label: "Total revenue",
    value: "6,595,000",
    unit: "Ks",
    detail: "Paid, non-cancelled orders",
    icon: Wallet,
    tone: "text-sky-700 bg-sky-50 dark:bg-sky-950/50 dark:text-sky-300",
  },
  {
    label: "Total orders",
    value: "6",
    unit: "orders",
    detail: "Across all order statuses",
    icon: ShoppingBag,
    tone: "text-violet-700 bg-violet-50 dark:bg-violet-950/50 dark:text-violet-300",
  },
  {
    label: "Customers",
    value: "23",
    unit: "customers",
    detail: "Registered customer accounts",
    icon: UsersRound,
    tone: "text-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 dark:text-emerald-300",
  },
  {
    label: "Products",
    value: "44",
    unit: "products",
    detail: "3 currently inactive",
    icon: Package,
    tone: "text-amber-700 bg-amber-50 dark:bg-amber-950/50 dark:text-amber-300",
  },
] as const

export type OrderStatus =
  | "SHIPPED"
  | "CONFIRMED"
  | "CANCELLED"
  | "DELIVERED"
  | "PROCESSING"

export const recentOrders = [
  {
    id: "ORD-34d80c8b",
    customer: "Mooktuu Mooktuu",
    initials: "MM",
    status: "SHIPPED",
    payment: "Pending",
    amount: "135,000",
    date: "Dec 7, 2026",
  },
  {
    id: "ORD-f7f158e9",
    customer: "Nyi Nyi Lynn",
    initials: "NL",
    status: "CONFIRMED",
    payment: "Paid",
    amount: "135,000",
    date: "Dec 7, 2026",
  },
  {
    id: "ORD-15cd38d8",
    customer: "Nyi Nyi Lynn",
    initials: "NL",
    status: "CANCELLED",
    payment: "Cancelled",
    amount: "135,000",
    date: "Dec 7, 2026",
  },
  {
    id: "ORD-a81d074e",
    customer: "Mooktuu Mooktuu",
    initials: "MM",
    status: "DELIVERED",
    payment: "Paid",
    amount: "5,640,000",
    date: "Dec 3, 2026",
  },
  {
    id: "ORD-e0b1bd6f",
    customer: "Mooktuu Mooktuu",
    initials: "MM",
    status: "PROCESSING",
    payment: "Paid",
    amount: "455,000",
    date: "Dec 3, 2026",
  },
  {
    id: "ORD-73e537ce",
    customer: "Aye Aye",
    initials: "AA",
    status: "DELIVERED",
    payment: "Paid",
    amount: "365,000",
    date: "Nov 30, 2026",
  },
] as const

export const categoryData = [
  { name: "Computer Accessories", count: 4 },
  { name: "Home & Living", count: 4 },
  { name: "Men's Fashion", count: 4 },
  { name: "Women's Fashion", count: 4 },
  { name: "Beauty & Personal Care", count: 3 },
  { name: "Headphones & Earbuds", count: 3 },
  { name: "Laptops", count: 3 },
  { name: "Smartphones", count: 3 },
  { name: "Sports & Outdoors", count: 3 },
  { name: "Tablets", count: 3 },
  { name: "Cameras", count: 2 },
  { name: "Gaming Devices", count: 2 },
  { name: "Monitors", count: 2 },
  { name: "Networking Devices", count: 2 },
  { name: "Smartwatches", count: 2 },
]

export const orderStatusMix = [
  { status: "Delivered", count: 2, color: "#10b981" },
  { status: "Shipped", count: 1, color: "#0ea5e9" },
  { status: "Confirmed", count: 1, color: "#6366f1" },
  { status: "Processing", count: 1, color: "#f59e0b" },
  { status: "Cancelled", count: 1, color: "#f43f5e" },
]

export const totalRecentOrders = orderStatusMix.reduce(
  (total, item) => total + item.count,
  0
)
export const orderStatusCircumference = 2 * Math.PI * 42
export const orderStatusSegments = orderStatusMix.map((item, index) => {
  const precedingCount = orderStatusMix
    .slice(0, index)
    .reduce((total, previousItem) => total + previousItem.count, 0)

  return {
    ...item,
    segmentLength: (item.count / totalRecentOrders) * orderStatusCircumference,
    segmentOffset:
      (precedingCount / totalRecentOrders) * orderStatusCircumference,
  }
})

export const statusStyles: Record<OrderStatus, string> = {
  SHIPPED:
    "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900 dark:bg-sky-950/50 dark:text-sky-300",
  CONFIRMED:
    "border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-300",
  CANCELLED:
    "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300",
  DELIVERED:
    "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300",
  PROCESSING:
    "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300",
}

export const revenueHighlights = [
  { label: "Today", amount: "0", note: "Daily revenue" },
  { label: "This week", amount: "135,000", note: "Weekly revenue" },
  { label: "This month", amount: "6,230,000", note: "Monthly revenue" },
]
