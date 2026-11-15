"use client"

import { useEffect, useRef, useState } from "react"
import { useTranslations } from "next-intl"
import { Check, Copy } from "lucide-react"
import { copyToClipboard } from "../lib/copy-to-clipboard"
import { formatCards } from "../lib/format-cards"

type Props = {
  cards: { term: string; definition: string }[]
}

type Status = "idle" | "copied" | "failed"

export function ExportCardsButton({ cards }: Props) {
  const t = useTranslations("deckExport")
  const [status, setStatus] = useState<Status>("idle")
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [])

  const text = formatCards(cards)

  const handleCopy = async () => {
    const ok = await copyToClipboard(text)
    setStatus(ok ? "copied" : "failed")

    if (timer.current) clearTimeout(timer.current)
    if (ok) {
      timer.current = setTimeout(() => setStatus("idle"), 2000)
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-muted-foreground">{t("hint")}</p>

      <button
        type="button"
        onClick={handleCopy}
        disabled={cards.length === 0}
        className="flex w-full items-center justify-center gap-2 rounded-full border border-border/70 bg-muted/40 py-2.5 text-sm font-medium disabled:opacity-40"
      >
        {status === "copied" ? (
          <>
            <Check className="size-4" />
            {t("copied")}
          </>
        ) : (
          <>
            <Copy className="size-4" />
            {t("button", { count: cards.length })}
          </>
        )}
      </button>

      {status === "failed" && (
        <div className="flex flex-col gap-2">
          <p className="text-xs text-destructive">{t("failed")}</p>
          <textarea
            readOnly
            value={text}
            rows={6}
            onFocus={(e) => e.currentTarget.select()}
            className="w-full resize-y rounded-xl border border-border bg-card p-3 text-xs"
          />
        </div>
      )}
    </div>
  )
}
