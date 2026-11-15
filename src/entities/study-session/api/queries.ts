import "server-only"
import { cache } from "react"
import { prisma } from "@/shared/server/db/prisma"
import { getLocalDateKey } from "@/shared/server/lib/timezone"
import { buildDays, daysAgo, type DayCount } from "@/shared/server/lib/days"

export type ActivityDay = DayCount

export const getRecentStudiedDecks = cache(
  async (userId: string, limit = 3) => {
    const sessions = await prisma.studySession.findMany({
      where: { userId },
      orderBy: { completedAt: "desc" },
      take: 20,
      include: {
        deck: { include: { _count: { select: { cards: true } } } },
      },
    })

    const seen = new Set<string>()
    const result: Array<{
      deck: (typeof sessions)[number]["deck"]
      lastStudiedAt: Date
    }> = []

    for (const s of sessions) {
      if (seen.has(s.deckId)) continue
      seen.add(s.deckId)
      result.push({ deck: s.deck, lastStudiedAt: s.completedAt })
      if (result.length >= limit) break
    }

    return result
  }
)

export const getStreak = cache(async (userId: string, timezone: string) => {
  const sessions = await prisma.studySession.findMany({
    where: { userId, completedAt: { gte: daysAgo(400) } },
    select: { completedAt: true },
  })

  return computeStreak(
    sessions.map((s) => s.completedAt),
    timezone
  )
})

function computeStreak(dates: Date[], timezone: string): number {
  const days = new Set(dates.map((d) => getLocalDateKey(d, timezone)))

  let streak = 0
  const cursor = new Date()

  if (!days.has(getLocalDateKey(cursor, timezone))) {
    cursor.setUTCDate(cursor.getUTCDate() - 1)
  }

  while (days.has(getLocalDateKey(cursor, timezone))) {
    streak++
    cursor.setUTCDate(cursor.getUTCDate() - 1)
  }

  return streak
}

export const getActivity = cache(
  async (userId: string, timezone: string, days = 182) => {
    const sessions = await prisma.studySession.findMany({
      where: { userId, completedAt: { gte: daysAgo(days + 1) } },
      select: { completedAt: true },
    })

    return buildDays(
      sessions.map((s) => s.completedAt),
      timezone,
      days
    )
  }
)

export const getLearnedWordsCount = cache(async (userId: string) => {
  return prisma.cardProgress.count({
    where: { userId, interval: { gt: 21 } },
  })
})
