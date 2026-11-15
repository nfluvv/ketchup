import { getLearnedWordsCount } from "@/entities/study-session/api/queries"
import { getTranslations } from "next-intl/server"
import { SettingsRow } from "@/shared/client/ui"
import { Brain } from "lucide-react"

export async function Learnt({ userId }: { userId: string }) {
  const learnedWordsCount = await getLearnedWordsCount(userId)
  const t = await getTranslations("profile")

  return (
    <div className="flex items-center justify-between">
      <SettingsRow
        icon={<Brain className="size-5" />}
        label={t("learnedWords")}
        showChevron={false}
        disabled
      >
        <p className="text-sm text-muted-foreground">
          <span className="font-semibold tracking-tight">
            {learnedWordsCount}
          </span>
        </p>
      </SettingsRow>
    </div>
  )
}
