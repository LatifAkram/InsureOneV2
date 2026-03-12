import { useCarousel } from '@/hooks/index.ts'
import { useVideoPlayback } from '@/hooks/index.ts'
import { carouselItems } from '@/constants/index.ts'
import { motion, AnimatePresence } from 'framer-motion'

/* ─── LOB Side Panel Data ─── */
interface LOBFeature {
  icon: React.ReactNode
  label: string
  detail: string
}

const lobPanelData: Record<number, { left: { title: string; features: LOBFeature[] }; right: { title: string; features: LOBFeature[] } }> = {
  0: { // Auto Insurance
    left: {
      title: 'Smart Protection',
      features: [
        { icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>, label: 'Collision Cover', detail: 'Full body repair' },
        { icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>, label: '24/7 Roadside', detail: 'Instant dispatch' },
        { icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>, label: 'Zero Paperwork', detail: 'Digital claims' },
      ],
    },
    right: {
      title: 'Coverage Highlights',
      features: [
        { icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5"><rect x="3" y="11" width="18" height="10" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>, label: 'Theft Protection', detail: 'GPS tracking' },
        { icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>, label: 'FASTag Alerts', detail: 'Low balance notify' },
        { icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>, label: 'Multi-Driver', detail: 'Family coverage' },
      ],
    },
  },
  1: { // Home Insurance
    left: {
      title: 'Home Safety',
      features: [
        { icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>, label: 'Structure Cover', detail: 'Full rebuilding' },
        { icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>, label: 'Maintenance', detail: 'Annual checkups' },
        { icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>, label: 'Disaster Ready', detail: 'Natural calamity' },
      ],
    },
    right: {
      title: 'Added Benefits',
      features: [
        { icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>, label: 'Smart Devices', detail: 'IoT monitoring' },
        { icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>, label: 'Liability Cover', detail: 'Guest injuries' },
        { icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>, label: 'Value Tracking', detail: 'Asset appraisal' },
      ],
    },
  },
  2: { // Health Insurance
    left: {
      title: 'Health Perks',
      features: [
        { icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5"><path d="M20.42 4.58a5.4 5.4 0 0 0-7.65 0l-.77.78-.77-.78a5.4 5.4 0 0 0-7.65 0C1.46 6.7 1.33 10.28 4 13l8 8 8-8c2.67-2.72 2.54-6.3.42-8.42z"/></svg>, label: 'Cashless Claims', detail: '5000+ hospitals' },
        { icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/></svg>, label: 'ABHA Card', detail: 'Digital health ID' },
        { icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>, label: '48hr Settlement', detail: 'Fast processing' },
      ],
    },
    right: {
      title: 'Wellness Suite',
      features: [
        { icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>, label: 'Health Tracker', detail: 'Vitals monitoring' },
        { icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>, label: 'Family Cover', detail: 'Up to 6 members' },
        { icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>, label: 'Mental Health', detail: 'Therapy sessions' },
      ],
    },
  },
  3: { // Workers Comp
    left: {
      title: 'Employee Shield',
      features: [
        { icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>, label: 'Injury Cover', detail: 'On-site & remote' },
        { icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>, label: 'Lost Wages', detail: '100% coverage' },
        { icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>, label: 'Legal Support', detail: 'Full compliance' },
      ],
    },
    right: {
      title: 'Business Benefits',
      features: [
        { icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>, label: 'Risk Analytics', detail: 'Safety dashboard' },
        { icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>, label: 'Team Plans', detail: 'Bulk enrollment' },
        { icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>, label: 'Rehab Support', detail: 'Return to work' },
      ],
    },
  },
}

const lobColors: Record<number, string> = {
  0: '#8B5CF6', // purple - auto
  1: '#10B981', // green - home
  2: '#3B82F6', // blue - health
  3: '#F59E0B', // amber - workers
}

/* ─── Transform configs ─── */
const desktopTransforms: Record<string, React.CSSProperties> = {
  center: {
    transform: 'translate(-50%, -50%) scale(1.15)',
    zIndex: 3,
    opacity: 1,
    filter: 'drop-shadow(0 20px 40px rgba(0, 0, 0, 0.1))',
  },
  left: {
    transform: 'translate(-120%, -50%) scale(0.6)',
    zIndex: 2,
    opacity: 0.6,
    filter: 'blur(1px) drop-shadow(0 10px 20px rgba(0, 0, 0, 0.05))',
  },
  right: {
    transform: 'translate(20%, -50%) scale(0.6)',
    zIndex: 2,
    opacity: 0.6,
    filter: 'blur(1px) drop-shadow(0 10px 20px rgba(0, 0, 0, 0.05))',
  },
  hidden: {
    transform: 'translate(-50%, -50%) scale(0.4)',
    zIndex: 1,
    opacity: 0,
    pointerEvents: 'none' as const,
  },
}

const mobileTransforms: Record<string, React.CSSProperties> = {
  center: {
    transform: 'translate(-50%, -50%) scale(1.05)',
    zIndex: 3,
    opacity: 1,
    filter: 'drop-shadow(0 16px 32px rgba(0, 0, 0, 0.1))',
  },
  left: {
    transform: 'translate(-105%, -50%) scale(0.5)',
    zIndex: 2,
    opacity: 0.4,
    filter: 'blur(2px)',
  },
  right: {
    transform: 'translate(5%, -50%) scale(0.5)',
    zIndex: 2,
    opacity: 0.4,
    filter: 'blur(2px)',
  },
  hidden: {
    transform: 'translate(-50%, -50%) scale(0.3)',
    zIndex: 1,
    opacity: 0,
    pointerEvents: 'none' as const,
  },
}

/* ─── Animation Variants ─── */
const panelVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
  exit: { opacity: 0, transition: { duration: 0.15 } },
}

const featureVariants = {
  hidden: { opacity: 0, x: -16, scale: 0.95 },
  visible: { opacity: 1, x: 0, scale: 1, transition: { duration: 0.35, ease: [0.25, 1, 0.5, 1] as [number, number, number, number] } },
}

const featureVariantsRight = {
  hidden: { opacity: 0, x: 16, scale: 0.95 },
  visible: { opacity: 1, x: 0, scale: 1, transition: { duration: 0.35, ease: [0.25, 1, 0.5, 1] as [number, number, number, number] } },
}

/* ─── Carousel Video Item ─── */
function CarouselVideoItem({ src, position, isMobile }: { src: string; position: string; isMobile: boolean }) {
  const videoRef = useVideoPlayback(position === 'center')
  const transforms = isMobile ? mobileTransforms : desktopTransforms

  return (
    <div
      className="absolute top-1/2 left-1/2 w-[260px] md:w-[400px] rounded-[20px] overflow-hidden transition-all duration-[600ms] ease-smooth"
      style={{
        transformOrigin: 'center',
        ...transforms[position],
      }}
    >
      <video
        ref={videoRef}
        src={src}
        muted
        loop
        playsInline
        className="w-full h-full object-cover"
        style={{ mixBlendMode: 'darken', filter: 'contrast(1.05)' }}
      />
    </div>
  )
}

/* ─── Feature Card ─── */
function FeatureCard({ icon, label, detail, color, direction }: LOBFeature & { color: string; direction: 'left' | 'right' }) {
  return (
    <motion.div
      variants={direction === 'left' ? featureVariants : featureVariantsRight}
      className="flex items-center gap-3 p-3 rounded-xl bg-white/80 backdrop-blur-sm border border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)] hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 cursor-default"
    >
      <div
        className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
        style={{ background: `${color}15`, color }}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-gray-800 leading-tight">{label}</p>
        <p className="text-[11px] text-gray-400 leading-tight">{detail}</p>
      </div>
    </motion.div>
  )
}

/* ─── Side Info Panel ─── */
function InfoPanel({ title, features, color, direction }: {
  title: string; features: LOBFeature[]; color: string; direction: 'left' | 'right'
}) {
  return (
    <motion.div
      variants={panelVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="flex flex-col gap-3 h-full justify-center"
    >
      <motion.div
        variants={direction === 'left' ? featureVariants : featureVariantsRight}
        className="mb-1"
      >
        <div
          className="inline-block w-8 h-1 rounded-full mb-2"
          style={{ background: color }}
        />
        <h3 className="font-display font-bold text-lg text-gray-800 leading-snug">{title}</h3>
      </motion.div>
      {features.map((f, i) => (
        <FeatureCard key={i} {...f} color={color} direction={direction} />
      ))}
    </motion.div>
  )
}

/* ─── Pill Detail Card ─── */
function DetailCard({ title, description, price, strikePrice, savings }: {
  title: string; description: string; price: string; strikePrice?: string; savings?: string
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.3, ease: [0.25, 1, 0.5, 1] as const }}
      className="inline-flex items-center justify-between gap-8 md:gap-12 bg-white rounded-full py-5 px-8 md:px-10 shadow-[0_10px_30px_rgba(0,0,0,0.08)] border border-gray-100 min-w-0 md:min-w-[450px]"
    >
      <div className="text-left">
        <h3 className="font-display text-base md:text-lg font-bold">{title}</h3>
        <p className="text-xs md:text-sm text-gray-500">{description}</p>
      </div>
      <div className="text-right shrink-0">
        <p className="font-display text-base md:text-lg font-bold">
          {price}
          {strikePrice && (
            <span className="text-xs md:text-sm text-gray-400 line-through font-medium ml-2">{strikePrice}</span>
          )}
        </p>
        {savings && (
          <span className="inline-block bg-green-50 text-green-500 border border-green-100 text-[11px] font-semibold px-3 py-0.5 rounded-full mt-1">
            {savings}
          </span>
        )}
      </div>
    </motion.div>
  )
}

/* ─── Progress Dots ─── */
function ProgressDots({ total, current, color }: { total: number; current: number; color: string }) {
  return (
    <div className="flex items-center justify-center gap-2 mt-4">
      {Array.from({ length: total }).map((_, i) => (
        <motion.div
          key={i}
          className="rounded-full"
          animate={{
            width: i === current ? 24 : 8,
            height: 8,
            backgroundColor: i === current ? color : '#D1D5DB',
          }}
          transition={{ duration: 0.3, ease: [0.25, 1, 0.5, 1] }}
        />
      ))}
    </div>
  )
}

/* ─── Main Carousel ─── */
export default function Carousel3D() {
  const { currentIndex, rotate, getItemPosition, onMouseEnter, onMouseLeave } = useCarousel(carouselItems.length)
  const currentData = carouselItems[currentIndex]
  const currentPanels = lobPanelData[currentIndex]
  const currentColor = lobColors[currentIndex]

  return (
    <motion.section
      className="py-12 md:py-16 px-5 overflow-hidden"
      id="products-section"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
    >
      <div className="max-w-[1200px] mx-auto text-center">
        <motion.div
          className="inline-flex items-center gap-2 bg-purple-50 text-purple-600 px-4 py-1.5 rounded-full text-sm font-semibold mb-5"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <span className="w-1.5 h-1.5 bg-purple-500 rounded-full" />
          Our Products
        </motion.div>
        <motion.h2
          className="font-display text-2xl md:text-3xl lg:text-4xl font-bold mb-3"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.05 }}
        >
          Protect what matters most
        </motion.h2>
        <motion.p
          className="text-gray-500 text-sm md:text-base max-w-lg mx-auto mb-8"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
        >
          Explore, compare, and book your ideal coverage from our digital showcase
        </motion.p>

        {/* Desktop: 3-column layout — Left Panel | Carousel | Right Panel */}
        <div onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave} className="hidden lg:grid lg:grid-cols-[240px_1fr_240px] gap-6 items-center mb-6">
          {/* Left Info Panel */}
          <AnimatePresence mode="wait">
            <InfoPanel
              key={`left-${currentIndex}`}
              title={currentPanels.left.title}
              features={currentPanels.left.features}
              color={currentColor}
              direction="left"
            />
          </AnimatePresence>

          {/* Carousel */}
          <div className="relative h-[380px] z-10" style={{ perspective: '1200px' }}>
            {carouselItems.map((item, index) => (
              <CarouselVideoItem
                key={item.id}
                src={item.videoSrc}
                position={getItemPosition(index)}
                isMobile={false}
              />
            ))}

            <button
              onClick={() => rotate(-1)}
              className="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg hover:bg-white hover:scale-105 active:scale-95 transition-all duration-200"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6" /></svg>
            </button>
            <button
              onClick={() => rotate(1)}
              className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg hover:bg-white hover:scale-105 active:scale-95 transition-all duration-200"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18l6-6-6-6" /></svg>
            </button>
          </div>

          {/* Right Info Panel */}
          <AnimatePresence mode="wait">
            <InfoPanel
              key={`right-${currentIndex}`}
              title={currentPanels.right.title}
              features={currentPanels.right.features}
              color={currentColor}
              direction="right"
            />
          </AnimatePresence>
        </div>

        {/* Mobile: stacked layout */}
        <div className="lg:hidden">
          <div className="relative h-[300px] mb-4" style={{ perspective: '1200px' }}>
            {carouselItems.map((item, index) => (
              <CarouselVideoItem
                key={item.id}
                src={item.videoSrc}
                position={getItemPosition(index)}
                isMobile={true}
              />
            ))}

            <button
              onClick={() => rotate(-1)}
              className="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg hover:bg-white hover:scale-105 active:scale-95 transition-all duration-200"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6" /></svg>
            </button>
            <button
              onClick={() => rotate(1)}
              className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg hover:bg-white hover:scale-105 active:scale-95 transition-all duration-200"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18l6-6-6-6" /></svg>
            </button>
          </div>

          {/* Mobile side panels in 2-col grid */}
          <div className="grid grid-cols-2 gap-3 mb-4 px-2">
            <AnimatePresence mode="wait">
              <InfoPanel
                key={`m-left-${currentIndex}`}
                title={currentPanels.left.title}
                features={currentPanels.left.features}
                color={currentColor}
                direction="left"
              />
            </AnimatePresence>
            <AnimatePresence mode="wait">
              <InfoPanel
                key={`m-right-${currentIndex}`}
                title={currentPanels.right.title}
                features={currentPanels.right.features}
                color={currentColor}
                direction="right"
              />
            </AnimatePresence>
          </div>
        </div>

        {/* Progress Dots */}
        <ProgressDots total={carouselItems.length} current={currentIndex} color={currentColor} />

        {/* Pill Detail Card */}
        <div className="mt-5">
          <AnimatePresence mode="wait">
            <DetailCard
              key={currentIndex}
              title={currentData.title}
              description={currentData.description}
              price={currentData.price}
              strikePrice={currentData.strikePrice}
              savings={currentData.savings}
            />
          </AnimatePresence>
        </div>
      </div>
    </motion.section>
  )
}
