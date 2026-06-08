import type { ReactNode } from 'react'

interface EmptyStateAction {
  label: string
  onClick: () => void
}

interface EmptyStateProps {
  icon: ReactNode
  title: string
  description?: string
  action?: EmptyStateAction
}

export default function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="text-gray-300 mb-4" aria-hidden="true">
        <div className="w-12 h-12 flex items-center justify-center mx-auto">{icon}</div>
      </div>
      <h3 className="text-base font-medium text-gray-500">{title}</h3>
      {description && (
        <p className="text-sm text-gray-400 mt-1 max-w-xs">{description}</p>
      )}
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="mt-4 px-4 py-2 bg-tea-600 text-white text-sm font-medium rounded-md hover:bg-tea-700 transition-colors"
        >
          {action.label}
        </button>
      )}
    </div>
  )
}
