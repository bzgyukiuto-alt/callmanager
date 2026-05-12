/**
 * Card / CardHeader / CardContent / CardFooter
 *
 * Props (all components):
 *   className?: string
 *   children:   React.ReactNode
 */
import { type HTMLAttributes } from 'react'

interface CardProps extends HTMLAttributes<HTMLDivElement> {}

export function Card({ className = '', children, ...props }: CardProps) {
  return (
    <div
      {...props}
      className={[
        'rounded-2xl border border-black/[0.06] bg-card text-card-foreground shadow-card',
        className,
      ].join(' ')}
    >
      {children}
    </div>
  )
}

export function CardHeader({ className = '', children, ...props }: CardProps) {
  return (
    <div
      {...props}
      className={['flex flex-col space-y-1 p-6', className].join(' ')}
    >
      {children}
    </div>
  )
}

export function CardContent({ className = '', children, ...props }: CardProps) {
  return (
    <div
      {...props}
      className={['p-6 pt-0', className].join(' ')}
    >
      {children}
    </div>
  )
}

export function CardFooter({ className = '', children, ...props }: CardProps) {
  return (
    <div
      {...props}
      className={['flex items-center p-6 pt-0', className].join(' ')}
    >
      {children}
    </div>
  )
}
