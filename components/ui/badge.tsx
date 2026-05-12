/**
 * Badge
 *
 * Props:
 *   variant?: 'default' | 'status-active' | 'status-waiting' | 'status-done'  default: 'default'
 *   className?: string
 *   children:   React.ReactNode
 */
import { type HTMLAttributes } from 'react'

type BadgeVariant = 'default' | 'status-active' | 'status-waiting' | 'status-done'

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
}

const variantClasses: Record<BadgeVariant, string> = {
  default:
    'bg-secondary text-secondary-foreground border border-black/[0.06]',
  'status-active':
    'bg-status-active/10 text-status-active border border-status-active/15',
  'status-waiting':
    'bg-status-waiting/10 text-status-waiting border border-status-waiting/15',
  'status-done':
    'bg-status-done/10 text-status-done border border-status-done/15',
}

export function Badge({
  variant = 'default',
  className = '',
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      {...props}
      className={[
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold leading-tight',
        variantClasses[variant],
        className,
      ].join(' ')}
    >
      {children}
    </span>
  )
}
