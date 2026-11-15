import "server-only"
import { getLocalDateKey } from "./timezone"

export type DayCount = { date: string; count: number }

export function daysAgo(days: number) {
  const d = new Date()
  d.setUTCDate(d.getUTCDate() - days)
  return d
}

export function buildDays(
  dates: Date[],
  timezone: string,
  days: number
): DayCount[] {
  const counts = new Map<string, number>()
  for (const d of dates) {
    const key = getLocalDateKey(d, timezone)
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }

  const result: DayCount[] = []
  const cursor = new Date()
  for (let i = 0; i < days; i++) {
    const key = getLocalDateKey(cursor, timezone)
    result.push({ date: key, count: counts.get(key) ?? 0 })
    cursor.setUTCDate(cursor.getUTCDate() - 1)
  }
  return result.reverse()
}
