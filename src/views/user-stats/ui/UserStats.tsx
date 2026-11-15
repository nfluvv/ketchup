import { getCurrentUser } from "@/entities/user/api/queries"
import { isPremium } from "@/entities/user/lib/is-premium"
import { getTranslations } from "next-intl/server"
import { Container, SettingsGroup } from "@/shared/client/ui"
import { Streak } from "@/widgets/streak-widget"
import { Learnt } from "@/widgets/learnt-widget"
import { Activity } from "@/widgets/activity-widget"
import { PremiumStats, PremiumTeaser } from "@/widgets/premium-stats-widget"
import { AuthGate } from "@/features/telegram-auth"

export async function UserStatsView() {
  const [user, t] = await Promise.all([
    getCurrentUser(),
    getTranslations("profile"),
  ])

  if (!user) return <AuthGate />

  return (
    <main>
      <Container>
        <div className="mt-8 flex flex-col gap-5">
          <SettingsGroup title={t("stats")}>
            <Streak userId={user.id} timezone={user.timezone} />
            <Learnt userId={user.id} />
            <Activity userId={user.id} timezone={user.timezone} />
            {isPremium(user) ? <PremiumStats user={user} /> : <PremiumTeaser />}
          </SettingsGroup>
        </div>
      </Container>
    </main>
  )
}
