/**
 * ToastProvider — global toast container.
 * Listens for 'tmap:toast' events dispatched by toast utility.
 * Place once inside App, outside Router.
 */

import { useEffect, useReducer, useCallback } from 'react'
import { CheckCircle2, XCircle, Info, AlertTriangle, X } from 'lucide-react'
import type { ToastPayload, ToastType } from '../lib/toast'
import { toast as toastLib } from '../lib/toast'

type Action =
  | { type: 'ADD'; payload: ToastPayload }
  | { type: 'REMOVE'; id: string }

function reducer(state: ToastPayload[], action: Action): ToastPayload[] {
  switch (action.type) {
    case 'ADD':
      return [action.payload, ...state].slice(0, 5) // max 5 toasts
    case 'REMOVE':
      return state.filter((t) => t.id !== action.id)
    default:
      return state
  }
}

const ICON: Record<ToastType, React.ReactNode> = {
  success: <CheckCircle2 size={16} className="text-green-600" />,
  error: <XCircle size={16} className="text-red-600" />,
  info: <Info size={16} className="text-blue-600" />,
  warning: <AlertTriangle size={16} className="text-orange-500" />,
}

const BG: Record<ToastType, string> = {
  success: 'border-green-200 bg-green-50',
  error: 'border-red-200 bg-red-50',
  info: 'border-blue-200 bg-blue-50',
  warning: 'border-orange-200 bg-orange-50',
}

const TEXT: Record<ToastType, string> = {
  success: 'text-green-800',
  error: 'text-red-800',
  info: 'text-blue-800',
  warning: 'text-orange-800',
}

export default function ToastProvider() {
  const [toasts, dispatch] = useReducer(reducer, [])

  const remove = useCallback((id: string) => {
    dispatch({ type: 'REMOVE', id })
  }, [])

  useEffect(() => {
    const handler = (e: Event) => {
      const payload = (e as CustomEvent<ToastPayload>).detail
      dispatch({ type: 'ADD', payload })
      const dur = payload.duration ?? 4000
      setTimeout(() => dispatch({ type: 'REMOVE', id: payload.id }), dur)
    }
    window.addEventListener(toastLib.EVENT, handler)
    return () => window.removeEventListener(toastLib.EVENT, handler)
  }, [])

  if (toasts.length === 0) return null

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2 max-w-sm w-full pointer-events-none"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          role="alert"
          className={`flex items-start gap-3 px-4 py-3 rounded-xl border shadow-md text-sm pointer-events-auto animate-fade-in ${BG[t.type]}`}
        >
          <span className="flex-shrink-0 mt-0.5">{ICON[t.type]}</span>
          <p className={`flex-1 leading-snug ${TEXT[t.type]}`}>{t.message}</p>
          <button
            type="button"
            aria-label="Đóng thông báo"
            onClick={() => remove(t.id)}
            className={`flex-shrink-0 mt-0.5 opacity-60 hover:opacity-100 transition-opacity ${TEXT[t.type]}`}
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  )
}
