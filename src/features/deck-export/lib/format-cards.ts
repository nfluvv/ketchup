type ExportableCard = { term: string; definition: string }

const clean = (s: string) => s.replace(/[\t\r\n]+/g, " ").trim()

export function formatCards(cards: ExportableCard[]): string {
  return cards
    .map((c) => `${clean(c.term)}\t${clean(c.definition)}`)
    .join("\n")
}