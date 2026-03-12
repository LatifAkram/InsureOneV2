import { useParticleCanvas } from '@/hooks/index.ts'

export default function ParticleCanvas() {
  const canvasRef = useParticleCanvas()

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full -z-[5] pointer-events-none"
    />
  )
}
