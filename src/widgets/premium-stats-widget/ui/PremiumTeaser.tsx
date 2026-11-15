import { getTranslations } from "next-intl/server"
import { BarChart3, Lock, Target, TrendingUp } from "lucide-react"
import { Link } from "@/shared/i18n/navigation"

export async function PremiumTeaser({ href = "/profile/paywall" }: { href?: string }) {
  const t = await getTranslations("premiumStats")

  const perks = [
    { icon: Target, label: t("teaserAccuracy") },
    { icon: BarChart3, label: t("teaserPerDay") },
    { icon: TrendingUp, label: t("teaserHardest") },
  ]

  return (
    <section className="flex flex-col gap-4 rounded-2xl bg-card p-4">
      <header className="flex items-center gap-3">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
          <Lock className="size-4" />
        </div>
        <div className="flex flex-col gap-1">
          <h2 className="text-base font-semibold leading-none">{t("teaserTitle")}</h2>
          <p className="text-xs text-muted-foreground">{t("teaserDescription")}</p>
        </div>
      </header>

      <ul className="flex flex-col gap-2">
        {perks.map(({ icon: Icon, label }) => (
          <li key={label} className="flex items-center gap-2.5 text-sm">
            <Icon className="size-4 text-muted-foreground" />
            {label}
          </li>
        ))}
      </ul>

      <Link
        href={href}
        className="w-full rounded-full bg-primary py-2.5 text-center text-sm font-medium text-primary-foreground"
      >
        {t("teaserAction")}
      </Link>
    </section>
  )
}