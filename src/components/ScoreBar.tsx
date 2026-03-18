import { scoreColor, scoreBackgroundColor, scoreTextColor } from '../lib/utils'

interface ScoreBarProps {
  label: string
  score: number
  max?: number
}

export default function ScoreBar({ label, score, max = 10 }: ScoreBarProps) {
  const clampedScore = Math.min(score, max)
  const percentage = (clampedScore / max) * 100
  const textColor = scoreTextColor(clampedScore)
  const bgColor = scoreBackgroundColor(clampedScore)

  return (
    <div className="flex items-center gap-4">
      <span className="text-sm font-medium text-apple-secondary min-w-40">{label}</span>
      <div className="flex-1">
        <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${scoreColor(clampedScore) === 'apple-green' ? 'bg-apple-green' : scoreColor(clampedScore) === 'apple-amber' ? 'bg-apple-amber' : 'bg-apple-red'}`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
      <span className={`badge ${bgColor} ${textColor} min-w-16 text-center`}>
        {clampedScore}/{max}
      </span>
    </div>
  )
}
