interface EmptyStateProps {
  icon?: string
  title: string
  description: string
}

export default function EmptyState({ icon = '📋', title, description }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4">
      <div className="text-5xl mb-4">{icon}</div>
      <h3 className="text-lg font-semibold text-apple-primary mb-2">{title}</h3>
      <p className="text-apple-secondary text-sm text-center max-w-sm">{description}</p>
    </div>
  )
}
