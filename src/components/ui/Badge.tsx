import { cn } from '@/lib/cn.ts'

interface BadgeProps {
  variant?: 'success' | 'warning' | 'neutral' | 'info'
  children: React.ReactNode
  className?: string
}

export default function Badge({ variant = 'neutral', children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold',
        {
          'bg-green-50 text-green-500': variant === 'success',
          'bg-yellow-50 text-yellow-600': variant === 'warning',
          'bg-gray-100 text-text-muted': variant === 'neutral',
          'bg-blue-50 text-blue-500': variant === 'info',
        },
        className
      )}
    >
      {children}
    </span>
  )
}
