import { useState, useCallback, useEffect, useRef } from 'react'

export type CarouselPosition = 'center' | 'left' | 'right' | 'hidden'

export function useCarousel(totalItems: number, autoRotateInterval = 3000) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const hoverRef = useRef(false)

  // Always-running interval — checks hover flag each tick
  useEffect(() => {
    intervalRef.current = setInterval(() => {
      if (!hoverRef.current && !document.hidden) {
        setCurrentIndex((prev) => (prev + 1) % totalItems)
      }
    }, autoRotateInterval)

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [totalItems, autoRotateInterval])

  const rotate = useCallback(
    (direction: 1 | -1) => {
      setCurrentIndex((prev) => (prev + direction + totalItems) % totalItems)
      // Reset the interval so it waits a full cycle after manual click
      if (intervalRef.current) clearInterval(intervalRef.current)
      intervalRef.current = setInterval(() => {
        if (!hoverRef.current && !document.hidden) {
          setCurrentIndex((prev) => (prev + 1) % totalItems)
        }
      }, autoRotateInterval)
    },
    [totalItems, autoRotateInterval]
  )

  const getItemPosition = useCallback(
    (index: number): CarouselPosition => {
      if (index === currentIndex) return 'center'
      if (index === (currentIndex - 1 + totalItems) % totalItems) return 'left'
      if (index === (currentIndex + 1) % totalItems) return 'right'
      return 'hidden'
    },
    [currentIndex, totalItems]
  )

  // Hover pause — just sets a flag, never kills the interval
  const onMouseEnter = useCallback(() => { hoverRef.current = true }, [])
  const onMouseLeave = useCallback(() => { hoverRef.current = false }, [])

  return { currentIndex, rotate, getItemPosition, onMouseEnter, onMouseLeave }
}
