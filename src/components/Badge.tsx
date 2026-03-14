import {
  scoreBackgroundColor,
  scoreTextColor,
  statusBgColor,
  statusColor,
  actionBadgeBgColor,
  actionBadgeColor,
  dealProbabilityColor
} from '../lib/utils'

interface BadgeProps {
  variant: 'score' | 'status' | 'action' | 'deal-probability' | 'simple'
  value: string | number
  className?: string
}

export default function Badge({ variant, value, className = '' }: BadgeProps) {
  let bgColor = ''
  let textColor = ''

  switch (variant) {
    case 'score':
      bgColor = scoreBackgroundColor(Number(value))
      textColor = scoreTextColor(Number(value))
      break
    case 'status':
      bgColor = statusBgColor(String(value))
      textColor = statusColor(String(value))
      break
    case 'action':
      bgColor = actionBadgeBgColor(String(value))
      textColor = actionBadgeColor(String(value))
      break
    case 'deal-probability':
      textColor = dealProbabilityColor(String(value))
      bgColor = 'bg-gray-50'
      break
    case 'simple':
    default:
      bgColor = 'bg-gray-100'
      textColor = 'text-apple-secondary'
  }

  return (
    <span className={`badge ${bgColor} ${textColor} ${className}`}>
      {value}
    </span>
  )
}
