import { useCursorGlow } from '@/hooks/index.ts'

export default function CursorGlow() {
  const glowRef = useCursorGlow()

  return (
    <div
      ref={glowRef}
      className="fixed w-[600px] h-[600px] rounded-full pointer-events-none -z-[1]"
      style={{
        background: 'radial-gradient(circle, rgba(124,58,237,0.05) 0%, transparent 60%)',
        transform: 'translate(-50%, -50%)',
      }}
    />
  )
}
