"use client"

import { useTransition } from "react"
import { useRouter } from "next/navigation"
import { toast } from "react-hot-toast"
import { useTranslations } from "next-intl"

import type { ProductId } from "@/entities/order/config/products"

import { createStarsInvoice } from "../api/create-stars-invoice"

const REFRESH_DELAYS_MS = [500, 2000, 5000]

export function useBuyPremium() {
  const t = useTranslations("profile")
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const buy = (productId: ProductId) => {
    startTransition(async () => {
      const tg = window.Telegram?.WebApp
      if (!tg) return void toast.error(t("openInTelegram"))

      const res = await createStarsInvoice(productId)
      if (!res.success) {
        return void toast.error(t(`errors.${res.error}`))
      }

      tg.openInvoice(res.url, (status) => {
        if (status === "paid") {
          toast.success(t("premiumActivated"))
          REFRESH_DELAYS_MS.forEach((ms) =>
            setTimeout(() => router.refresh(), ms)
          )
        } else if (status === "failed") {
          toast.error(t("paymentFailed"))
        }
      })
    })
  }

  return { buy, isPending }
}
