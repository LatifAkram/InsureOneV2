import { useState } from 'react'
import { motion } from 'framer-motion'
import familyImg from '@/assets/images/family.png'
import healthImg from '@/assets/images/health.png'
import qrImg from '@/assets/qr/mobile_qr.png'
import QRModal from './QRModal.tsx'

const stagger = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.2 } },
}

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.25, 1, 0.5, 1] as const } },
}

/* ─── Customer Reviews Data ─── */
const reviews = [
  { name: 'Sarah M.', role: 'Auto Insurance', rating: 5, text: 'Saved $400 on my renewal. The AI agent made it effortless!', color: '#8B5CF6' },
  { name: 'Raj P.', role: 'Health Plan', rating: 5, text: 'Claims settled in 48 hours. Absolutely incredible service.', color: '#3B82F6' },
  { name: 'Emily T.', role: 'Home Insurance', rating: 5, text: 'Best insurance app I\'ve ever used. Clean, fast, reliable.', color: '#10B981' },
  { name: 'David K.', role: 'Workers Comp', rating: 4, text: 'Managing policies for my team has never been this easy.', color: '#F59E0B' },
  { name: 'Lisa W.', role: 'Auto Insurance', rating: 5, text: 'The QR scan feature to go mobile is genius!', color: '#EC4899' },
  { name: 'Alex J.', role: 'Health Plan', rating: 5, text: 'ABHA card integration saved me hours at the hospital.', color: '#6366F1' },
  { name: 'Priya S.', role: 'Home Insurance', rating: 5, text: 'Real-time alerts kept me ahead of every deadline.', color: '#14B8A6' },
  { name: 'Marco R.', role: 'Auto Insurance', rating: 4, text: 'FASTag alerts have saved me from multiple fines.', color: '#F97316' },
]

function StarRating({ count }: { count: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} width="12" height="12" viewBox="0 0 24 24" fill={i < count ? '#F59E0B' : '#E2E8F0'} stroke="none">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      ))}
    </div>
  )
}

function ReviewCard({ name, role, rating, text, color }: typeof reviews[0]) {
  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-5 w-[280px] shrink-0 shadow-[0_4px_20px_rgba(0,0,0,0.04)] border border-gray-100/50 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300">
      <div className="flex items-center gap-3 mb-3">
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0"
          style={{ background: color }}
        >
          {name[0]}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-gray-800 truncate">{name}</p>
          <p className="text-[11px] text-gray-400">{role}</p>
        </div>
      </div>
      <StarRating count={rating} />
      <p className="text-[13px] text-gray-600 mt-2.5 leading-relaxed line-clamp-2">{text}</p>
    </div>
  )
}

/* ─── Infinite Marquee ─── */
function ReviewMarquee() {
  const doubled = [...reviews, ...reviews]
  return (
    <div className="relative mt-16 overflow-hidden">
      {/* Fade edges */}
      <div className="absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none" />
      <motion.div
        className="flex gap-4 w-max"
        animate={{ x: ['0%', '-50%'] }}
        transition={{ x: { duration: 40, ease: 'linear', repeat: Infinity } }}
      >
        {doubled.map((review, i) => (
          <ReviewCard key={i} {...review} />
        ))}
      </motion.div>
    </div>
  )
}

export default function HeroSection() {
  const [qrOpen, setQrOpen] = useState(false)

  return (
    <section className="pt-[140px] md:pt-[180px] pb-8 md:pb-12 px-5 relative overflow-hidden" id="hero-section">
      <div className="max-w-[1200px] mx-auto flex flex-col md:flex-row justify-between items-start text-left gap-8 md:gap-12">
        <motion.div
          className="flex-1"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <h1 className="font-display text-[32px] md:text-[40px] lg:text-[56px] leading-[1.1] font-bold mb-6 tracking-tight">
            Have an award-winning<br />insurer by your side
          </h1>
        </motion.div>

        <motion.div
          className="flex flex-wrap gap-4 md:gap-8 pt-0 md:pt-2.5"
          variants={stagger}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={fadeUp} className="flex items-center gap-3 text-gray-500">
            <img src={familyImg} className="w-8 h-8 grayscale opacity-60" alt="award" />
            <span className="font-semibold text-[15px]">#1*<br />insurance app</span>
          </motion.div>
          <motion.div variants={fadeUp} className="flex items-center gap-3 text-gray-500">
            <img src={healthImg} className="w-8 h-8 grayscale opacity-60" alt="award" />
            <span className="font-semibold text-[15px]">Best direct<br />insurer 2025</span>
          </motion.div>
          <motion.div
            variants={fadeUp}
            className="hidden md:flex items-center gap-3 bg-white border border-gray-100 rounded-2xl px-4 py-3 cursor-pointer hover:shadow-md hover:-translate-y-0.5 transition-all duration-300"
            onClick={() => setQrOpen(true)}
          >
            <img src={qrImg} className="w-10 h-10 rounded" alt="QR" />
            <div>
              <p className="text-[11px] text-gray-400 uppercase tracking-wide">Try on mobile</p>
              <p className="text-xs font-semibold">Click to expand</p>
            </div>
          </motion.div>
          <motion.button
            variants={fadeUp}
            className="md:hidden bg-[#111] text-white px-6 py-3 rounded-full text-sm font-semibold hover:shadow-lg transition-all"
            onClick={() => setQrOpen(true)}
          >
            Get the app
          </motion.button>
        </motion.div>
      </div>

      {/* Customer Reviews Marquee */}
      <div className="max-w-[1200px] mx-auto">
        <ReviewMarquee />
      </div>

      <QRModal isOpen={qrOpen} onClose={() => setQrOpen(false)} />
    </section>
  )
}
