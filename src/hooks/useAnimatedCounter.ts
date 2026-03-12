import { useState, useEffect, useRef } from 'react'
import { easeOutQuart } from '@/lib/animation-utils.ts'

interface UseAnimatedCounterOptions {
  duration?: number
  decimals?: number
  enabled?: boolean
}

export function useAnimatedCounter(
  target: number,
  options: UseAnimatedCounterOptions = {}
) {
  const { duration = 2000, decimals = 0, enabled = true } = options
  const [value, setValue] = useState('0')
  const hasAnimated = useRef(false)

  useEffect(() => {
    if (!enabled || hasAnimated.current) return
    hasAnimated.current = true

    const start = performance.now()

    function update(now: number) {
      const p = Math.min((now - start) / duration, 1)
      const ease = easeOutQuart(p)
      const v = target * ease
      setValue(decimals > 0 ? v.toFixed(decimals) : Math.round(v).toString())
      if (p < 1) requestAnimationFrame(update)
    }

    requestAnimationFrame(update)
  }, [enabled, target, duration, decimals])

  return value
}
