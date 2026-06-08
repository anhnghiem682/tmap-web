import type { ReactNode } from 'react'

type TooltipSide = 'top' | 'right' | 'bottom' | 'left'

interface TooltipProps {
  content: string
  side?: TooltipSide
  children: ReactNode
  className?: string
}

const SIDE_CLASSES: Record<TooltipSide, string> = {
  top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
  bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
  left: 'right-full top-1/2 -translate-y-1/2 mr-2',
  right: 'left-full top-1/2 -translate-y-1/2 ml-2',
}

export default function Tooltip({ content, side = 'top', children, className = '' }: TooltipProps) {
  return (
    <div className={`relative inline-flex group ${className}`}>
      {children}
      <span
        role="tooltip"
        className={`absolute ${SIDE_CLASSES[side]} z-[600] px-2 py-1 bg-gray-900 text-white text-xs rounded shadow-lg whitespace-nowrap pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150`}
      >
        {content}
      </span>
    </div>
  )
}
