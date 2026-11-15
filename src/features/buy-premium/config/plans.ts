import type { ProductId } from "@/entities/order/config/products"

export const PLAN_CONFIG = [
  { productId: "premium_month", key: "month" },
  { productId: "premium_year", key: "year" },
  { productId: "premium_lifetime", key: "lifetime", highlighted: true },
] as const satisfies ReadonlyArray<{
  productId: ProductId
  key: string
  highlighted?: boolean
}>

export const DEFAULT_PRODUCT_ID: ProductId = "premium_lifetime"

export const FEATURE_KEYS = [
  "decks",
  "import",
  "analytics",
  "priority",
] as const
