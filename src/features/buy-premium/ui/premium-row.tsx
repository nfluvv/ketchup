"use client"

import { Crown } from "lucide-react"
import { useFormatter, useTranslations } from "next-intl"

import { SettingsRow } from "@/shared/client/ui"

type PremiumRowProps = {
  premiumUntil: Date | string | null
  active: boolean
}

const DATE_FORMAT = { day: "2-digit", month: "2-digit", year: "2-digit" } as const

export function PremiumRow({ premiumUntil, active }: PremiumRowProps) {
  const t = useTranslations("profile")
  const format = useFormatter()
  const until = premiumUntil ? new Date(premiumUntil) : null

  return (
    <SettingsRow
      icon={<Crown className="size-5" />}
      label={t("subscription")}
      href={active ? undefined : "/profile/paywall"}
      value={
        active && until ? (
          <span className="text-primary">
            {t("statusPremium", { date: format.dateTime(until, DATE_FORMAT) })}
          </span>
        ) : (
          t("statusFree")
        )
      }
    />
  )
}