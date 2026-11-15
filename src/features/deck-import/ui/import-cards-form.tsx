"use client"

import { useMemo, useState, useTransition } from "react"
import { useTranslations } from "next-intl"
import { parseCards } from "../lib/parse-cards"
import { importCardsAction, type ImportedCard } from "../api/import-cards"

type Props = {
  deckId: string
  remaining: number
  onImported: (cards: ImportedCard[]) => void
}

export function ImportCardsForm({ deckId, remaining, onImported }: Props) {
  const t = useTranslations("deckImport")
  const [raw, setRaw] = useState("")
  const [message, setMessage] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const { cards, skipped } = useMemo(() => parseCards(raw), [raw])
  const overLimit = cards.length > remaining

  const submit = () => {
    startTransition(async () => {
      try {
        const res = await importCardsAction(deckId, raw)
        if (res.ok) {
          onImported(res.cards)
          setRaw("")
          setMessage(t("success", { count: res.cards.length }))
        } else {
          setMessage(t(`errors.${res.error}`))
        }
      } catch {
        setMessage(t("errors.failed"))
      }
    })
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-muted-foreground">{t("hint")}</p>

      <textarea
        value={raw}
        onChange={(e) => {
          setRaw(e.target.value)
          setMessage(null)
        }}
        rows={8}
        placeholder={t("placeholder")}
        className="w-full resize-y rounded-xl border border-border bg-card p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />

      {raw.trim() && (
        <p className="text-xs text-muted-foreground">
          {t("preview", { count: cards.length, skipped })}
        </p>
      )}

      {overLimit && (
        <p className="text-xs text-destructive">
          {t("errors.cardsLimitReached")}
        </p>
      )}

      {message && <p className="text-sm">{message}</p>}

      <button
        type="button"
        onClick={submit}
        disabled={isPending || cards.length === 0 || overLimit}
        className="w-full rounded-full bg-primary py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-40"
      >
        {isPending ? t("importing") : t("button", { count: cards.length })}
      </button>
    </div>
  )
}
