export function countMatches(text: string, query: string): number {
  if (!query) return 0
  return text.split(query).length - 1
}

export function replaceFirstOccurrence(text: string, query: string, replacement: string): string {
  if (!query) return text
  const index = text.indexOf(query)
  if (index === -1) return text
  return text.slice(0, index) + replacement + text.slice(index + query.length)
}

export function replaceAllOccurrences(text: string, query: string, replacement: string): string {
  if (!query) return text
  return text.split(query).join(replacement)
}
