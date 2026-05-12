/**
 * Button
 *
 * Props:
 *   variant?: 'default' | 'outline' | 'ghost' | 'destructive'  default: 'default'
 *   size?:    'sm' | 'md' | 'lg'                                default: 'md'
 *   disabled?: boolean
 *   onClick?:  React.MouseEventHandler<HTMLButtonElement>
 *   type?:     'button' | 'submit' | 'reset'
 *   className?: string
 *   children:  React.ReactNode
 */
import { type ButtonHTMLAttributes } from 'react'

type Variant = 'default' | 'outline' | 'ghost' | 'destructive'
type Size = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
}

const variantClasses: Record<Variant, string> = {
  default:
    'bg-primary text-white shadow-btn-primary ' +
    'hover:brightness-110 active:brightness-90',
  outline:
    'border border-border/80 bg-white/70 text-foreground shadow-btn ' +
    'hover:bg-white hover:border-border active:bg-secondary/80',
  ghost:
    'bg-transparent text-foreground ' +
    'hover:bg-black/[0.05] active:bg-black/[0.08]',
  destructive:
    'bg-destructive text-white shadow-btn ' +
    'hover:brightness-110 active:brightness-90',
}

const sizeClasses: Record<Size, string> = {
  sm: 'h-8 px-3.5 text-[13px] rounded-xl gap-1.5',
  md: 'h-9 px-4.5 text-[14px] rounded-xl gap-2',
  lg: 'h-11 px-6 text-[15px] rounded-2xl gap-2',
}

export function Button({
  variant = 'default',
  size = 'md',
  className = '',
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      disabled={disabled}
      className={[
        'inline-flex items-center justify-center font-medium',
        'transition-all duration-150 ease-apple',
        'focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/40',
        'disabled:pointer-events-none disabled:opacity-40',
        'active:scale-[0.97]',
        variantClasses[variant],
        sizeClasses[size],
        className,
      ].join(' ')}
    >
      {children}
    </button>
  )
}
