"use server"

import { revalidatePath } from "next/cache"
import { auth } from "@/auth"
import { prisma } from "@/shared/server/db/prisma"
import { getCardsLimit } from "@/shared/config/decks"
import { parseCards } from "../lib/parse-cards"

const MAX_RAW_LENGTH = 100_000
const MAX_CARDS_PER_IMPORT = 500

export type ImportedCard = { id: string; term: string; definition: string }

export type ImportResult =
  | { ok: true; cards: ImportedCard[]; skipped: number }
  | { ok: false; error: "empty" | "tooMany" | "cardsLimitReached" }

export async function importCardsAction(
  deckId: string,
  raw: string
): Promise<ImportResult> {
  const session = await auth()
  if (!session?.user?.id) throw new Error("Unauthorized")
  const userId = session.user.id

  if (raw.length > MAX_RAW_LENGTH) return { ok: false, error: "tooMany" }

  // импортировать можно только в свою колоду
  const deck = await prisma.deck.findFirst({
    where: { id: deckId, userId },
    select: { id: true, _count: { select: { cards: true } } },
  })
  if (!deck) throw new Error("Forbidden")

  const { cards, skipped } = parseCards(raw)
  if (cards.length === 0) return { ok: false, error: "empty" }
  if (cards.length > MAX_CARDS_PER_IMPORT)
    return { ok: false, error: "tooMany" }

  const limit = await getCardsLimit(userId)
  if (deck._count.cards + cards.length > limit) {
    return { ok: false, error: "cardsLimitReached" }
  }

  // один запрос: либо добавятся все карточки, либо ни одной
  const created = await prisma.card.createManyAndReturn({
    data: cards.map((c) => ({ ...c, deckId })),
    select: { id: true, term: true, definition: true },
  })

  revalidatePath(`/decks/${deckId}`)

  return { ok: true, cards: created, skipped }
}
