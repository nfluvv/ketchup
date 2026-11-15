import { getLocale, getTranslations } from "next-intl/server"
import { isPremium } from "@/entities/user/lib/is-premium"
import {
  getHardestCards,
  getReviewSummary,
  getReviewsPerDay,
} from "@/entities/review-log/api/queries"

type Props = {
  user: { id: string; timezone: string; premiumUntil: Date | null }
}

const RATINGS = [
  { key: "again", color: "bg-destructive" },
  { key: "hard", color: "bg-muted-foreground/50" },
  { key: "good", color: "bg-primary/60" },
  { key: "easy", color: "bg-primary" },
] as const

export async function PremiumStats({ user }: Props) {
  if (!isPremium(user)) return null

  const [t, locale, summary, perDay, hardest] = await Promise.all([
    getTranslations("premiumStats"),
    getLocale(),
    getReviewSummary(user.id, 30),
    getReviewsPerDay(user.id, user.timezone, 30),
    getHardestCards(user.id, 5),
  ])

  const dateFmt = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  })
  const fmt = (date: string) => dateFmt.format(new Date(`${date}T00:00:00Z`))

  const max = Math.max(1, ...perDay.map((d) => d.count))

  return (
    <section className="flex flex-col gap-5 rounded-2xl bg-card p-4">
      <header className="flex flex-col gap-1">
        <h2 className="text-base leading-none font-semibold">{t("title")}</h2>
        <p className="text-xs text-muted-foreground">{t("period")}</p>
      </header>

      {summary.total === 0 ? (
        <p className="text-sm text-muted-foreground">{t("empty")}</p>
      ) : (
        <>
          <dl className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-muted/50 p-3">
              <dt className="text-[11px] text-muted-foreground">
                {t("reviews")}
              </dt>
              <dd className="text-2xl font-semibold tabular-nums">
                {summary.total}
              </dd>
            </div>
            <div className="rounded-xl bg-muted/50 p-3">
              <dt className="text-[11px] text-muted-foreground">
                {t("accuracy")}
              </dt>
              <dd className="text-2xl font-semibold tabular-nums">
                {summary.accuracy}%
              </dd>
            </div>
          </dl>

          <div className="flex flex-col gap-2">
            <h3 className="text-sm font-medium">{t("ratings")}</h3>
            <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-muted">
              {RATINGS.map(({ key, color }, i) => {
                const count = summary.byQuality[i]
                if (count === 0) return null
                return (
                  <div
                    key={key}
                    className={color}
                    style={{ width: `${(count / summary.total) * 100}%` }}
                  />
                )
              })}
            </div>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
              {RATINGS.map(({ key, color }, i) => (
                <li key={key} className="flex items-center gap-2">
                  <span className={`size-2 shrink-0 rounded-full ${color}`} />
                  <span className="text-muted-foreground">{t(key)}</span>
                  <span className="ml-auto font-medium tabular-nums">
                    {summary.byQuality[i]}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-2">
            <h3 className="text-sm font-medium">{t("perDay")}</h3>
            <div className="flex h-24 items-end gap-0.5">
              {perDay.map((d) => (
                <div
                  key={d.date}
                  title={t("perDayTitle", {
                    date: fmt(d.date),
                    count: d.count,
                  })}
                  className="flex h-full min-w-0 flex-1 items-end"
                >
                  <div
                    className={`w-full rounded-t-[2px] ${
                      d.count > 0 ? "bg-primary" : "bg-muted"
                    }`}
                    style={{
                      height:
                        d.count > 0
                          ? `${Math.max(8, (d.count / max) * 100)}%`
                          : "4%",
                    }}
                  />
                </div>
              ))}
            </div>
            <div className="flex justify-between text-[10px] text-muted-foreground">
              <span>{fmt(perDay[0].date)}</span>
              <span>{fmt(perDay[perDay.length - 1].date)}</span>
            </div>
          </div>

          {hardest.length > 0 && (
            <div className="flex flex-col gap-2">
              <h3 className="text-sm font-medium">{t("hardest")}</h3>
              <ul className="flex flex-col divide-y divide-border">
                {hardest.map((c) => (
                  <li key={c.id} className="flex items-center gap-3 py-2">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{c.term}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {c.definition}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {t("fails", { count: c.fails })}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </section>
  )
}
