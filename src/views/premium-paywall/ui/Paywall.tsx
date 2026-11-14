import { redirect } from "next/navigation"
import { Check, Sparkles } from "lucide-react"
import { getTranslations } from "next-intl/server"

import { auth } from "@/auth"
import { prisma } from "@/shared/server/db/prisma"
import { Container } from "@/shared/client/ui"
import { PRODUCTS } from "@/entities/order/config/products"
import { isPremium } from "@/entities/user/lib/is-premium"
import { FEATURE_KEYS, PLAN_CONFIG } from "@/features/buy-premium/config/plans"

import { PaywallPlans } from "./PaywallPlans"

export async function PaywallView() {
  const session = await auth()
  if (session?.user?.id) {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { premiumUntil: true },
    })
    if (user && isPremium(user)) redirect("/profile")
  }

  const t = await getTranslations("paywall")

  const plans = PLAN_CONFIG.map((p) => ({
    ...p,
    stars: PRODUCTS[p.productId].stars,
  }))

  return (
    <main className="pb-12">
      <Container>
        <div className="mt-8 flex flex-col gap-8">
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              <Sparkles className="size-3.5" />
              <span>{t("badge")}</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {t("title")}
            </h1>
            <p className="max-w-xs text-sm text-muted-foreground">
              {t("subtitle")}
            </p>
          </div>

          <div className="flex flex-col gap-3.5 rounded-2xl border border-border bg-card p-5">
            {FEATURE_KEYS.map((key) => (
              <div key={key} className="flex items-start gap-3">
                <div className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                  <Check className="size-3.5" />
                </div>
                <span className="text-sm leading-snug text-card-foreground">
                  {t(`features.${key}`)}
                </span>
              </div>
            ))}
          </div>

          <PaywallPlans plans={plans} />
        </div>
      </Container>
    </main>
  )
}