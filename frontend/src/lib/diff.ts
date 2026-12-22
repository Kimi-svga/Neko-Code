export type DiffLine = {
  type: 'context' | 'removed' | 'added'
  text: string
}

const MAX_CHANGED_LINES = 100
const CONTEXT_LINES = 2

export function computeDiff(before: string, after: string): DiffLine[] {
  const beforeLines = before.split('\n')
  const afterLines = after.split('\n')

  let prefix = 0
  while (
    prefix < beforeLines.length &&
    prefix < afterLines.length &&
    beforeLines[prefix] === afterLines[prefix]
  ) {
    prefix += 1
  }

  let suffix = 0
  while (
    suffix < beforeLines.length - prefix &&
    suffix < afterLines.length - prefix &&
    beforeLines[beforeLines.length - 1 - suffix] === afterLines[afterLines.length - 1 - suffix]
  ) {
    suffix += 1
  }

  const beforeMiddle = beforeLines.slice(prefix, beforeLines.length - suffix)
  const afterMiddle = afterLines.slice(prefix, afterLines.length - suffix)
  const lines: DiffLine[] = []

  beforeLines
    .slice(Math.max(0, prefix - CONTEXT_LINES), prefix)
    .forEach((text) => lines.push({ type: 'context', text }))

  beforeMiddle.slice(0, MAX_CHANGED_LINES).forEach((text) => lines.push({ type: 'removed', text }))
  afterMiddle.slice(0, MAX_CHANGED_LINES).forEach((text) => lines.push({ type: 'added', text }))

  if (suffix > 0) {
    afterLines
      .slice(afterLines.length - suffix, afterLines.length - suffix + CONTEXT_LINES)
      .forEach((text) => lines.push({ type: 'context', text }))
  }

  return lines
}
