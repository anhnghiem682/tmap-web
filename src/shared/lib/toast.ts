/**
 * Simple toast utility — no external lib required.
 * Dispatches a CustomEvent that ToastProvider listens to.
 */

export type ToastType = 'success' | 'error' | 'info' | 'warning'

export interface ToastPayload {
  id: string
  type: ToastType
  message: string
  duration?: number
}

const TOAST_EVENT = 'tmap:toast'

function dispatch(type: ToastType, message: string, duration = 4000) {
  const payload: ToastPayload = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    type,
    message,
    duration,
  }
  window.dispatchEvent(new CustomEvent(TOAST_EVENT, { detail: payload }))
}

export const toast = {
  success: (msg: string, duration?: number) => dispatch('success', msg, duration),
  error: (msg: string, duration?: number) => dispatch('error', msg, duration),
  info: (msg: string, duration?: number) => dispatch('info', msg, duration),
  warning: (msg: string, duration?: number) => dispatch('warning', msg, duration),
  EVENT: TOAST_EVENT,
}

export default toast
