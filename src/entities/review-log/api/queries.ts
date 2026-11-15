import "server-only"
import { cache } from "react"
import { prisma } from "@/shared/server/db/prisma"
import { buildDays, daysAgo } from "@/shared/server/lib/days"

export const getReviewSummary = cache(async (userId: string, days = 30) => {
  const rows = await prisma.reviewLog.groupBy({
    by: ["quality"],
    where: { userId, reviewedAt: { gte: daysAgo(days) } },
    _count: { _all: true },
  })

  const byQuality = [0, 1, 2, 3].map(
    (q) => rows.find((r) => r.quality === q)?._count._all ?? 0
  )
  const total = byQuality.reduce((a, b) => a + b, 0)
  const good = byQuality[2] + byQuality[3]

  return {
    total,
    byQuality,
    accuracy: total ? Math.round((good / total) * 100) : 0,
  }
})

export const getReviewsPerDay = cache(
  async (userId: string, timezone: string, days = 30) => {
    const logs = await prisma.reviewLog.findMany({
      where: { userId, reviewedAt: { gte: daysAgo(days + 1) } },
      select: { reviewedAt: true },
    })

    return buildDays(
      logs.map((l) => l.reviewedAt),
      timezone,
      days
    )
  }
)

export const getHardestCards = cache(async (userId: string, limit = 5) => {
  const rows = await prisma.reviewLog.groupBy({
    by: ["cardId"],
    where: { userId, quality: 0 },
    _count: { _all: true },
    orderBy: { _count: { cardId: "desc" } },
    take: limit,
  })
  if (rows.length === 0) return []

  const cards = await prisma.card.findMany({
    where: { id: { in: rows.map((r) => r.cardId) } },
    select: { id: true, term: true, definition: true },
  })
  const byId = new Map(cards.map((c) => [c.id, c]))

  return rows.flatMap((r) => {
    const card = byId.get(r.cardId)
    return card ? [{ ...card, fails: r._count._all }] : []
  })
})
