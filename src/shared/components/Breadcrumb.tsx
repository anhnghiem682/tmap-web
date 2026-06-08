import { ChevronRight } from 'lucide-react'

interface BreadcrumbItem {
  label: string
  href?: string
}

interface BreadcrumbProps {
  items: BreadcrumbItem[]
  className?: string
}

export default function Breadcrumb({ items, className = '' }: BreadcrumbProps) {
  // Truncate if > 4 items: show first, ..., last two
  const displayItems =
    items.length > 4
      ? [items[0], { label: '...', href: undefined }, ...items.slice(-2)]
      : items

  return (
    <nav aria-label="Breadcrumb" className={`flex items-center ${className}`}>
      <ol className="flex items-center gap-1">
        {displayItems.map((item, index) => {
          const isLast = index === displayItems.length - 1
          return (
            <li key={index} className="flex items-center gap-1">
              {index > 0 && (
                <ChevronRight size={14} className="text-gray-300 flex-shrink-0" aria-hidden="true" />
              )}
              {isLast ? (
                <span className="text-sm font-medium text-gray-900 truncate max-w-[160px]">
                  {item.label}
                </span>
              ) : item.href ? (
                <a
                  href={item.href}
                  className="text-sm text-gray-500 hover:text-gray-700 transition-colors truncate max-w-[120px]"
                >
                  {item.label}
                </a>
              ) : (
                <span className="text-sm text-gray-500 truncate max-w-[120px]">
                  {item.label}
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
