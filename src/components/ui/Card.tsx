import { cn } from '@/lib/cn.ts'

interface CardProps {
  children: React.ReactNode
  className?: string
  onClick?: () => void
}

export default function Card({ children, className, onClick }: CardProps) {
  return (
    <div
      className={cn(
        'bg-white rounded-lg border border-[rgba(15,23,42,0.06)] shadow-card p-6',
        'transition-all duration-300 ease-smooth',
        onClick && 'cursor-pointer hover:shadow-hover hover:-translate-y-0.5',
        className
      )}
      onClick={onClick}
    >
      {children}
    </div>
  )
}
