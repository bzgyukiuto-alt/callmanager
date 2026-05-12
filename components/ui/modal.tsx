'use client'

/**
 * Modal（確認ダイアログ汎用）
 */
import { useEffect, type ReactNode } from 'react'
import { Button } from './button'
import { X } from 'lucide-react'

interface ModalProps {
  open: boolean
  onClose: () => void
  title?: string
  description?: string
  confirmLabel?: string
  cancelLabel?: string
  onConfirm?: () => void
  variant?: 'default' | 'destructive'
  children?: ReactNode
  hideFooter?: boolean
}

export function Modal({
  open,
  onClose,
  title,
  description,
  confirmLabel = '確認',
  cancelLabel = 'キャンセル',
  onConfirm,
  variant = 'default',
  children,
  hideFooter = false,
}: ModalProps) {
  useEffect(() => {
    if (!open) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 pt-40"
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? 'modal-title' : undefined}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-md animate-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <div className="relative z-10 w-full max-w-md rounded-3xl border border-black/[0.06]
        bg-card/95 shadow-modal animate-scale-in flex flex-col max-h-[90vh]">

        {/* Fixed header */}
        <div className="flex items-start justify-between px-6 pt-6 pb-4 shrink-0">
          <div>
            {title && (
              <h2 id="modal-title" className="text-[17px] font-semibold text-foreground tracking-tight">
                {title}
              </h2>
            )}
            {description && (
              <p className="mt-1 text-[14px] text-muted-foreground leading-relaxed">{description}</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="ml-4 shrink-0 h-7 w-7 flex items-center justify-center
              rounded-full bg-black/[0.06] text-muted-foreground
              transition-colors hover:bg-black/10 hover:text-foreground"
          >
            <X size={14} strokeWidth={2.5} />
          </button>
        </div>

        {/* Scrollable content */}
        {children && (
          <div className="overflow-y-auto px-6 flex-1 min-h-0">
            {children}
          </div>
        )}

        {/* Fixed footer */}
        {!hideFooter && (
          <div className="flex justify-end gap-2 px-6 py-4 shrink-0 border-t border-black/[0.05]">
            <Button variant="outline" size="sm" onClick={onClose}>
              {cancelLabel}
            </Button>
            {onConfirm && (
              <Button
                variant={variant === 'destructive' ? 'destructive' : 'default'}
                size="sm"
                onClick={() => { onConfirm(); onClose() }}
              >
                {confirmLabel}
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
