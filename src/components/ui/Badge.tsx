import { cn } from '@/lib/cn.ts'

interface BadgeProps {
  variant?: 'success' | 'warning' | 'neutral' | 'info' | 'error'
  children: React.ReactNode
  className?: string
}

export default function Badge({ variant = 'neutral', children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold tracking-wide shadow-sm border',
        {
          'bg-gradient-to-r from-emerald-50 to-green-50 text-emerald-600 border-emerald-100/50 shadow-emerald-500/10': variant === 'success',
          'bg-gradient-to-r from-amber-50 to-yellow-50 text-amber-600 border-amber-100/50 shadow-amber-500/10': variant === 'warning',
          'bg-gradient-to-r from-slate-50 to-gray-50 text-slate-500 border-slate-100/50 shadow-slate-500/5': variant === 'neutral',
          'bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-600 border-blue-100/50 shadow-blue-500/10': variant === 'info',
          'bg-gradient-to-r from-rose-50 to-red-50 text-rose-600 border-rose-100/50 shadow-rose-500/10': variant === 'error',
        },
        className
      )}
    >
      {children}
    </span>
  )
}
