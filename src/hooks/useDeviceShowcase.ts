import { useState, useEffect, useCallback, useRef } from 'react'
import type { DeviceType } from '@/types/index.ts'

const DEVICES: DeviceType[] = ['ios', 'android', 'web']

export function useDeviceShowcase(interval = 2000) {
  const [activeDevice, setActiveDevice] = useState<DeviceType>('ios')
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const startAutoSwitch = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current)
    intervalRef.current = setInterval(() => {
      setActiveDevice((prev) => {
        const idx = DEVICES.indexOf(prev)
        return DEVICES[(idx + 1) % DEVICES.length]
      })
    }, interval)
  }, [interval])

  const switchDevice = useCallback(
    (device: DeviceType) => {
      setActiveDevice(device)
      startAutoSwitch()
    },
    [startAutoSwitch]
  )

  useEffect(() => {
    startAutoSwitch()
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [startAutoSwitch])

  return { activeDevice, switchDevice, devices: DEVICES }
}
