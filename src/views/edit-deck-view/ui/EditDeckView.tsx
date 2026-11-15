"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import { Layers } from "lucide-react"

import { AddCardForm } from "@/features/create-card"
import { ImportCardsForm } from "@/features/deck-import"
import { ExportCardsButton } from "@/features/deck-export"
import { SaveDeckControl } from "@/features/save-deck-changes"
import { Input, Label, Container } from "@/shared/client/ui"
import { DeckCardsList } from "@/widgets/deck-cards-list"

type CardItem = {
  id: string
  term: string
  definition: string
}

type DeckStatus = "DRAFT" | "PRIVATE" | "PUBLIC"

type DeckEditDashboardProps = {
  initialDeck: {
    id: string
    title: string | null
    description: string | null
    status: DeckStatus
    cards: CardItem[]
  }
  cardsLimit: number
}

export function EditDeckView({
  initialDeck,
  cardsLimit,
}: DeckEditDashboardProps) {
  const t = useTranslations("deckCreation")
  const tImport = useTranslations("deckImport")
  const tExport = useTranslations("deckExport")

  const [cards, setCards] = useState<CardItem[]>(initialDeck.cards)
  const [title, setTitle] = useState(initialDeck.title ?? "")
  const [description, setDescription] = useState(initialDeck.description ?? "")
  const [status, setStatus] = useState(initialDeck.status)

  const trimmedTitle = title.trim()

  return (
    <main className="text-foreground">
      <Container className="py-5 sm:py-8">
        <div className="overflow-hidden rounded-2xl">
          <header className="border-b border-border/60 px-4 py-4">
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
              <div className="flex min-w-0 flex-1 basis-60 items-center gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-border/60 bg-muted/40">
                  <Layers className="size-4 text-muted-foreground" />
                </div>

                <div className="min-w-0">
                  <p className="font-mono text-[9px] font-medium tracking-[0.16em] text-muted-foreground/60 uppercase">
                    {t("editDeck")}
                  </p>

                  <h1 className="mt-0.5 truncate text-lg font-semibold tracking-tight">
                    {trimmedTitle || t("title")}
                  </h1>
                </div>
              </div>

              <div className="flex basis-full items-center gap-2 text-xs text-muted-foreground">
                <span>{t("cardsCountLabel")}</span>

                <span className="font-mono font-medium text-foreground tabular-nums">
                  {cards.length} / {cardsLimit}
                </span>
              </div>
            </div>
          </header>

          <section className="px-5 py-6">
            <div className="mb-5">
              <div className="flex items-baseline justify-between gap-4">
                <div>
                  <h2 className="text-base font-semibold">{t("cards")}</h2>

                  <p className="mt-1 text-xs text-muted-foreground">
                    {t("cardsDescription")}
                  </p>
                </div>
              </div>
            </div>

            <DeckCardsList
              deckId={initialDeck.id}
              cards={cards}
              onCardsChange={setCards}
            />

            <div className="mt-6 border-t border-border/60 pt-6">
              <AddCardForm
                deckId={initialDeck.id}
                onCardAdded={(card) => setCards((prev) => [...prev, card])}
              />
            </div>

            <details className="mt-6 border-t border-border/60 pt-6">
              <summary className="cursor-pointer text-sm font-medium">
                {tImport("title")}
              </summary>

              <div className="mt-4">
                <ImportCardsForm
                  deckId={initialDeck.id}
                  remaining={Math.max(0, cardsLimit - cards.length)}
                  onImported={(added) =>
                    setCards((prev) => [...prev, ...added])
                  }
                />
              </div>
            </details>

            <details className="mt-6 border-t border-border/60 pt-6">
              <summary className="cursor-pointer text-sm font-medium">
                {tExport("title")}
              </summary>

              <div className="mt-4">
                <ExportCardsButton cards={cards} />
              </div>
            </details>
          </section>

          <section className="border-t border-border/60 px-5 py-6">
            <div className="mb-6">
              <h2 className="text-base font-semibold">{t("deckSettings")}</h2>

              <p className="mt-1 text-xs text-muted-foreground">
                {t("deckSettingsDescription")}
              </p>
            </div>

            <div className="grid gap-5">
              <div className="space-y-2">
                <Label htmlFor="deck-title">{t("titleLabel")}</Label>

                <Input
                  id="deck-title"
                  placeholder={t("titlePlaceholder")}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="deck-description">
                  {t("descriptionLabel")}
                </Label>

                <Input
                  id="deck-description"
                  placeholder={t("descriptionPlaceholder")}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </div>
          </section>

          <SaveDeckControl
            deckId={initialDeck.id}
            title={trimmedTitle}
            description={description}
            cardsCount={cards.length}
            currentStatus={status}
            disabled={!trimmedTitle}
            onSaved={setStatus}
          />
        </div>
      </Container>
    </main>
  )
}
