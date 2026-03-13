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
        'bg-white/80 backdrop-blur-3xl rounded-[20px] border border-white/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-6',
        'transition-all duration-400 ease-out',
        onClick && 'cursor-pointer hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] hover:-translate-y-1 hover:border-purple-100/50 hover:bg-white/90',
        className
      )}
      onClick={onClick}
    >
      {children}
    </div>
  )
}
