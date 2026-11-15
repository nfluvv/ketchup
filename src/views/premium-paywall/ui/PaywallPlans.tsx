"use client"

import { useState } from "react"
import { Star } from "lucide-react"
import { useTranslations } from "next-intl"

import type { ProductId } from "@/entities/order/config/products"
import { BuyPremiumButton } from "@/features/buy-premium"
import { DEFAULT_PRODUCT_ID } from "@/features/buy-premium"
import { cn } from "@/shared/client/lib/utils"
import { TelegramStarIcon } from "@/shared/client/ui/icons"

export type PaywallPlan = {
  productId: ProductId
  key: string
  stars: number
  highlighted?: boolean
}

export function PaywallPlans({ plans }: { plans: PaywallPlan[] }) {
  const t = useTranslations("paywall")
  const [selectedId, setSelectedId] = useState<ProductId>(DEFAULT_PRODUCT_ID)

  const active = plans.find((p) => p.productId === selectedId) ?? plans[0]

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        {plans.map((plan) => {
          const isSelected = plan.productId === selectedId

          return (
            <button
              key={plan.productId}
              type="button"
              onClick={() => setSelectedId(plan.productId)}
              className={cn(
                "relative flex items-center justify-between rounded-2xl border p-4 text-left transition-all",
                isSelected
                  ? "border-primary bg-primary/10 shadow-lg shadow-primary/15"
                  : "border-border bg-card hover:border-primary/40"
              )}
            >
              {plan.highlighted && (
                <span className="absolute -top-2.5 right-4 rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-primary-foreground uppercase">
                  {t(`plans.${plan.key}.badge`)}
                </span>
              )}

              <div>
                <div className="font-semibold text-foreground">
                  {t(`plans.${plan.key}.title`)}
                </div>
                <div className="mt-0.5 text-xs text-muted-foreground">
                  {t(`plans.${plan.key}.subtitle`)}
                </div>
              </div>

              <div className="flex items-center gap-1 font-bold text-foreground">
                <span>{plan.stars}</span>
                <TelegramStarIcon className="size-4 fill-current text-yellow-500" />
              </div>
            </button>
          )
        })}
      </div>

      <BuyPremiumButton productId={active.productId} stars={active.stars} />
    </div>
  )
}
