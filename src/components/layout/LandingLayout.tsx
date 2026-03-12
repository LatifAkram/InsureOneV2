import { Outlet } from 'react-router-dom'
import Navbar from './Navbar.tsx'
import Footer from './Footer.tsx'
import CursorGlow from '@/components/landing/CursorGlow.tsx'

export default function LandingLayout() {
  return (
    <>
      <CursorGlow />
      <div className="fixed inset-0 -z-[2] pointer-events-none bg-[radial-gradient(circle_at_15%_10%,rgba(124,58,237,0.06)_0%,transparent_40%),radial-gradient(circle_at_85%_30%,rgba(59,130,246,0.05)_0%,transparent_40%),radial-gradient(circle_at_50%_80%,rgba(16,185,129,0.03)_0%,transparent_50%)]" />
      <Navbar />
      <Outlet />
      <Footer />
    </>
  )
}
