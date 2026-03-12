import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/cn.ts'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'text' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', loading, children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          'inline-flex items-center justify-center gap-2 font-semibold transition-all duration-300 ease-smooth rounded-full',
          {
            'bg-text-main text-white hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0': variant === 'primary',
            'bg-purple-600 text-white hover:bg-purple-700 hover:-translate-y-0.5': variant === 'secondary',
            'text-purple-600 hover:text-purple-700 bg-transparent': variant === 'text',
            'bg-transparent hover:bg-gray-100 text-text-muted': variant === 'ghost',
          },
          {
            'px-4 py-2 text-sm': size === 'sm',
            'px-5 py-2.5 text-sm': size === 'md',
            'px-6 py-3 text-base': size === 'lg',
          },
          'disabled:opacity-50 disabled:cursor-not-allowed',
          className
        )}
        {...props}
      >
        {loading && (
          <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
        )}
        {children}
      </button>
    )
  }
)

Button.displayName = 'Button'
export default Button
