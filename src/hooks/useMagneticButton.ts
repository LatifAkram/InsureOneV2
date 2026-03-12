import { useRef, useCallback } from 'react'

export function useMagneticButton(strength = 0.2) {
  const ref = useRef<HTMLButtonElement>(null)

  const onMouseMove = useCallback(
    (e: React.MouseEvent) => {
      const btn = ref.current
      if (!btn) return
      const r = btn.getBoundingClientRect()
      const x = (e.clientX - r.left - r.width / 2) * strength
      const y = (e.clientY - r.top - r.height / 2) * strength
      btn.style.transform = `translate(${x}px, ${y}px)`
    },
    [strength]
  )

  const onMouseLeave = useCallback(() => {
    if (ref.current) ref.current.style.transform = ''
  }, [])

  return { ref, onMouseMove, onMouseLeave }
}
