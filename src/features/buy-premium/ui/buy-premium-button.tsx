"use client"

import { Star } from "lucide-react"
import { useTranslations } from "next-intl"

import type { ProductId } from "@/entities/order/config/products"

import { useBuyPremium } from "../model/use-buy-premium"
import { TelegramStarIcon } from "@/shared/client/ui/icons/telegram-star"

type BuyPremiumButtonProps = {
  productId: ProductId
  stars: number
}

export function BuyPremiumButton({ productId, stars }: BuyPremiumButtonProps) {
  const t = useTranslations("paywall")
  const { buy, isPending } = useBuyPremium()

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => buy(productId)}
      className="flex w-full items-center justify-center gap-1 rounded-xl bg-primary px-4 py-3.5 font-semibold text-primary-foreground transition-all hover:bg-primary/90 active:scale-[0.98] disabled:opacity-50"
    >
      <span>{isPending ? t("creating") : t("pay", { stars })}</span>
      {!isPending && <TelegramStarIcon className="size-4 fill-current" />}
    </button>
  )
}
