import { useCallback } from 'react'

interface WindowWithToast extends Window {
  toast?: {
    success: (message: string, duration?: number) => void;
    error: (message: string, duration?: number) => void;
    warning: (message: string, duration?: number) => void;
    info: (message: string, duration?: number) => void;
  };
}

interface ToastApi {
  success: (message: string, duration?: number) => void
  error: (message: string, duration?: number) => void
  warning: (message: string, duration?: number) => void
  info: (message: string, duration?: number) => void
}

export function useToast(): ToastApi {
  const showToast = useCallback((type: 'success' | 'error' | 'warning' | 'info', message: string, duration = 3000) => {
    if (typeof window !== 'undefined') {
      const windowWithToast = window as WindowWithToast
      if (windowWithToast.toast) {
        windowWithToast.toast[type](message, duration)
      }
    }
  }, [])

  return {
    success: (message, duration) => showToast('success', message, duration),
    error: (message, duration) => showToast('error', message, duration),
    warning: (message, duration) => showToast('warning', message, duration),
    info: (message, duration) => showToast('info', message, duration),
  }
}
