import { cn } from '@/lib/cn.ts'

interface SpinnerProps {
  size?: 'sm' | 'md'
  className?: string
}

export default function Spinner({ size = 'sm', className }: SpinnerProps) {
  return (
    <span
      className={cn(
        'inline-block border-2 border-current border-t-transparent rounded-full animate-spin',
        size === 'sm' ? 'w-4 h-4' : 'w-6 h-6',
        className
      )}
    />
  )
}
