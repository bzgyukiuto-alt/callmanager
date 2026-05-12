'use client'

/**
 * Toast / ToastProvider
 */
import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { CheckCircle, XCircle, Info } from 'lucide-react'

type ToastType = 'success' | 'error' | 'info'

interface ToastItem {
  id: number
  message: string
  type: ToastType
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastType) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

const typeStyles: Record<ToastType, { wrapper: string; icon: string }> = {
  success: {
    wrapper: 'border-l-[3px] border-l-status-done bg-card/95',
    icon:    'text-status-done',
  },
  error: {
    wrapper: 'border-l-[3px] border-l-destructive bg-card/95',
    icon:    'text-destructive',
  },
  info: {
    wrapper: 'border-l-[3px] border-l-primary bg-card/95',
    icon:    'text-primary',
  },
}

const TypeIcon = ({ type }: { type: ToastType }) => {
  const cls = 'h-4 w-4 shrink-0 mt-px'
  if (type === 'success') return <CheckCircle className={cls} strokeWidth={2} />
  if (type === 'error')   return <XCircle     className={cls} strokeWidth={2} />
  return                         <Info        className={cls} strokeWidth={2} />
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const counterRef = useRef(0)

  const showToast = useCallback((message: string, type: ToastType = 'info') => {
    const id = ++counterRef.current
    setToasts((prev) => [...prev, { id, message, type }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 3200)
  }, [])

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="alert"
            className={[
              'flex items-start gap-3 min-w-[260px] max-w-xs',
              'rounded-2xl border border-black/[0.06] px-4 py-3',
              'shadow-card-md backdrop-blur-xl animate-in',
              typeStyles[toast.type].wrapper,
            ].join(' ')}
          >
            <span className={typeStyles[toast.type].icon}>
              <TypeIcon type={toast.type} />
            </span>
            <p className="text-[13.5px] text-foreground leading-snug">{toast.message}</p>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}
