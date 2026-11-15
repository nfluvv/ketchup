export type ParsedCard = { term: string; definition: string }
export type ParseResult = { cards: ParsedCard[]; skipped: number }

export const MAX_FIELD_LENGTH = 500

export function parseCards(raw: string): ParseResult {
  const cards: ParsedCard[] = []
  let skipped = 0

  for (const line of raw.split(/\r?\n/)) {
    if (!line.trim()) continue

    const sep = line.includes("\t") ? "\t" : ";"
    const idx = line.indexOf(sep)
    if (idx === -1) {
      skipped++
      continue
    }

    const term = line.slice(0, idx).trim()
    const definition = line.slice(idx + 1).trim()

    if (
      !term ||
      !definition ||
      term.length > MAX_FIELD_LENGTH ||
      definition.length > MAX_FIELD_LENGTH
    ) {
      skipped++
      continue
    }

    cards.push({ term, definition })
  }

  return { cards, skipped }
}
