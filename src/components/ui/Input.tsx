import { forwardRef, type InputHTMLAttributes } from 'react'
import { cn } from '@/lib/cn.ts'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, id, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={id} className="text-xs font-semibold text-text-muted uppercase tracking-wide">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={id}
          className={cn(
            'w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm',
            'focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500',
            'transition-all duration-200 placeholder:text-text-light',
            className
          )}
          {...props}
        />
      </div>
    )
  }
)

Input.displayName = 'Input'
export default Input
