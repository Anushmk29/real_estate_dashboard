interface StatCardProps {
  label: string
  value: string | number
  subtext?: string
  icon?: React.ReactNode
}

export default function StatCard({ label, value, subtext, icon }: StatCardProps) {
  return (
    <div className="card bg-apple-surface">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-apple-secondary mb-2">{label}</p>
          <p className="text-3xl font-bold text-apple-primary">{value}</p>
          {subtext && <p className="text-xs text-apple-secondary mt-1">{subtext}</p>}
        </div>
        {icon && <div className="text-2xl opacity-50">{icon}</div>}
      </div>
    </div>
  )
}
