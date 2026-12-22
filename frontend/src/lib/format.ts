export function formatRelativeTime(value: string | null | undefined): string {
  if (!value) return ''

  const date = new Date(value)
  const diff = date.getTime() - Date.now()
  const absoluteDiff = Math.abs(diff)

  if (absoluteDiff < 60_000) return 'сейчас'

  const formatter = new Intl.RelativeTimeFormat('ru', { numeric: 'auto' })

  if (absoluteDiff < 3_600_000) {
    return formatter.format(Math.round(diff / 60_000), 'minute')
  }

  if (absoluteDiff < 86_400_000) {
    return formatter.format(Math.round(diff / 3_600_000), 'hour')
  }

  if (absoluteDiff < 604_800_000) {
    return formatter.format(Math.round(diff / 86_400_000), 'day')
  }

  return formatter.format(Math.round(diff / 604_800_000), 'week')
}

export function shortSha(sha: string): string {
  return sha.slice(0, 7)
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return ''

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  return new Intl.DateTimeFormat('ru-RU', {
    year: 'numeric',
    month: 'long',
  }).format(date)
}
