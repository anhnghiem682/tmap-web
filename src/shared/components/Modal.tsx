import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { X } from 'lucide-react'

type ModalSize = 'sm' | 'md' | 'lg' | 'xl'

interface ModalProps {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
  /** Legacy prop: explicit pixel width — takes precedence over `size` */
  width?: number | string
  /** New: named size — sm=480, md=600, lg=800, xl=1000 */
  size?: ModalSize
  footer?: ReactNode
}

const SIZE_MAP: Record<ModalSize, number> = {
  sm: 480,
  md: 600,
  lg: 800,
  xl: 1000,
}

export default function Modal({
  open,
  title,
  onClose,
  children,
  width,
  size = 'md',
  footer,
}: ModalProps) {
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  if (!open) return null

  // Resolve width: explicit width > size-based > default
  const resolvedWidth = width ?? SIZE_MAP[size]

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-[500] flex items-center justify-center p-4 bg-black/40 backdrop-blur-[2px] animate-fade-scale-in"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="flex flex-col bg-white rounded-2xl shadow-lg max-w-[90vw] max-h-[90vh]"
        style={{ width: resolvedWidth }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 flex-shrink-0">
          <h2 className="text-base font-semibold text-gray-900 m-0">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="w-8 h-8 flex items-center justify-center rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 overflow-y-auto flex-1 max-h-[calc(100vh-200px)]">
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-2 flex-shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}
