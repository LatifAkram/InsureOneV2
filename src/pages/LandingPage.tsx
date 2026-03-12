import HeroSection from '@/components/landing/HeroSection.tsx'
import TrustStats from '@/components/landing/TrustStats.tsx'
import Carousel3D from '@/components/landing/Carousel3D.tsx'
import AppShowcase from '@/components/landing/AppShowcase.tsx'
import PlatformSection from '@/components/landing/PlatformSection.tsx'

export default function LandingPage() {
  return (
    <>
      <HeroSection />
      <TrustStats />
      <Carousel3D />
      <AppShowcase />
      <PlatformSection />
    </>
  )
}
