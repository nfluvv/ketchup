"use client"

import { Crown } from "lucide-react"
import { useFormatter, useTranslations } from "next-intl"

import { SettingsRow } from "@/shared/client/ui"

type PremiumRowProps = {
  premiumUntil: Date | string | null
  active: boolean
  lifetime: boolean
}

export function PremiumRow({
  premiumUntil,
  active,
  lifetime,
}: PremiumRowProps) {
  const t = useTranslations("profile")
  const format = useFormatter()
  const until = premiumUntil ? new Date(premiumUntil) : null

  return (
    <SettingsRow
      icon={<Crown className="size-5" />}
      label={t("subscription")}
      href={active ? undefined : "/profile/paywall"}
      showChevron={!active}
      disabled={active}
      value={
        lifetime ? (
          <span className="text-primary">{t("statusLifetime")}</span>
        ) : active && until ? (
          <span className="text-primary">
            {t("statusPremium", { date: format.dateTime(until, "short") })}
          </span>
        ) : (
          t("statusFree")
        )
      }
    />
  )
}
