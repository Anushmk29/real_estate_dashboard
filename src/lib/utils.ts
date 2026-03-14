export function scoreColor(score: number): string {
  if (score >= 8) return 'apple-green'
  if (score >= 5) return 'apple-amber'
  return 'apple-red'
}

export function scoreBackgroundColor(score: number): string {
  if (score >= 8) return 'bg-green-50'
  if (score >= 5) return 'bg-amber-50'
  return 'bg-red-50'
}

export function scoreTextColor(score: number): string {
  if (score >= 8) return 'text-apple-green'
  if (score >= 5) return 'text-apple-amber'
  return 'text-apple-red'
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

export function formatTime(dateString: string): string {
  return new Date(dateString).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

export function parseJSON<T>(json: string | object | null | undefined, fallback: T): T {
  if (!json) return fallback
  if (typeof json === 'object') return json as T
  try {
    return JSON.parse(json) as T
  } catch {
    return fallback
  }
}

export function statusColor(status: string): string {
  const statusLower = status?.toLowerCase() || ''
  if (statusLower === 'complete') return 'apple-green'
  if (statusLower === 'partial') return 'apple-amber'
  if (statusLower === 'very_brief') return 'apple-red'
  return 'apple-secondary'
}

export function statusBgColor(status: string): string {
  const statusLower = status?.toLowerCase() || ''
  if (statusLower === 'complete') return 'bg-green-50'
  if (statusLower === 'partial') return 'bg-amber-50'
  if (statusLower === 'very_brief') return 'bg-red-50'
  return 'bg-gray-50'
}

export function actionBadgeColor(action: string): string {
  switch (action) {
    case 'SEND_RANGE': return 'apple-blue'
    case 'CALL_BACK': return 'apple-amber'
    case 'ARCHIVE': return 'apple-secondary'
    case 'NURTURE': return 'purple-500'
    case 'CONTRACTED': return 'apple-green'
    default: return 'apple-secondary'
  }
}

export function actionBadgeBgColor(action: string): string {
  switch (action) {
    case 'SEND_RANGE': return 'bg-blue-50'
    case 'CALL_BACK': return 'bg-amber-50'
    case 'ARCHIVE': return 'bg-gray-50'
    case 'NURTURE': return 'bg-purple-50'
    case 'CONTRACTED': return 'bg-green-50'
    default: return 'bg-gray-50'
  }
}

export function dealProbabilityColor(probability: string): string {
  const prob = probability?.toLowerCase() || ''
  if (prob === 'high') return 'apple-green'
  if (prob === 'medium') return 'apple-amber'
  if (prob === 'low' || prob === 'very_low') return 'apple-red'
  return 'apple-secondary'
}

export function booleanToStatus(value: boolean | string): string {
  if (typeof value === 'string') return value
  return value ? 'Yes' : 'No'
}
