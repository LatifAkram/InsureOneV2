import { useRef, useCallback } from 'react'

export function use3DCard(intensity = 4) {
  const ref = useRef<HTMLDivElement>(null)

  const onMouseMove = useCallback(
    (e: React.MouseEvent) => {
      const card = ref.current
      if (!card) return
      const r = card.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width - 0.5
      const y = (e.clientY - r.top) / r.height - 0.5
      card.style.transform = `perspective(1000px) rotateX(${y * -intensity}deg) rotateY(${x * intensity}deg) translateY(-8px) scale(1.01)`
    },
    [intensity]
  )

  const onMouseLeave = useCallback(() => {
    if (ref.current) ref.current.style.transform = ''
  }, [])

  return { ref, onMouseMove, onMouseLeave }
}
