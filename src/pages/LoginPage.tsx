import AnimatedBlobs from '@/components/login/AnimatedBlobs.tsx'
import ParticleCanvas from '@/components/login/ParticleCanvas.tsx'
import LoginCard from '@/components/login/LoginCard.tsx'

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-5 bg-app relative">
      <AnimatedBlobs />
      <ParticleCanvas />
      <LoginCard />
    </div>
  )
}
