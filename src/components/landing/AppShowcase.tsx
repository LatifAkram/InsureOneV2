import { useDeviceShowcase } from '@/hooks/index.ts'
import { motion, AnimatePresence } from 'framer-motion'
import type { DeviceType } from '@/types/index.ts'
import { cn } from '@/lib/cn.ts'
import carImg from '@/assets/images/car.png'
import healthImg from '@/assets/images/health.png'

/* ─── Device Frame Config ─── */
const deviceFrame: Record<DeviceType, { w: number; h: number; radius: number; screenRadius: number }> = {
  ios: { w: 320, h: 600, radius: 40, screenRadius: 32 },
  android: { w: 320, h: 600, radius: 24, screenRadius: 16 },
  web: { w: 480, h: 600, radius: 12, screenRadius: 8 },
}

const deviceLabels: Record<DeviceType, string> = {
  ios: 'iOS',
  android: 'Android',
  web: 'Web Portal',
}

/* ─── SVG Icons ─── */
const icons = {
  lock: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6"><rect x="3" y="11" width="18" height="10" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>,
  fastag: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /></svg>,
  calendar: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6"><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>,
  heartbeat: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6"><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></svg>,
  card: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6"><rect x="3" y="5" width="18" height="14" rx="2" ry="2" /><line x1="3" y1="10" x2="21" y2="10" /></svg>,
  heart: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6"><path d="M20.42 4.58a5.4 5.4 0 0 0-7.65 0l-.77.78-.77-.78a5.4 5.4 0 0 0-7.65 0C1.46 6.7 1.33 10.28 4 13l8 8 8-8c2.67-2.72 2.54-6.3.42-8.42z" /></svg>,
  camera: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" /><circle cx="12" cy="13" r="4" /></svg>,
  pulse: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>,
  chat: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>,
  shield: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>,
  smile: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6"><circle cx="12" cy="12" r="10" /><path d="M8 14s1.5 2 4 2 4-2 4-2" /><line x1="9" y1="9" x2="9.01" y2="9" /><line x1="15" y1="9" x2="15.01" y2="9" /></svg>,
  barChart: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6"><line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" /></svg>,
  users: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>,
  download: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>,
  file: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" /><polyline points="13 2 13 9 20 9" /></svg>,
}

/* ─── Side Panel Data with Icons ─── */
interface MiniCard {
  icon: React.ReactNode
  text: string
  activeColor?: string
}

interface PanelData {
  title: string
  cards: MiniCard[]
  graphic?: { type: 'image'; src: string; gradient: string } | { type: 'none' }
}

const sidePanelData: Record<DeviceType, { left: PanelData; right: PanelData }> = {
  ios: {
    left: {
      title: 'Real-time insights\nfor your vehicles',
      cards: [
        { icon: icons.lock, text: 'Check and pay\ntraffic fines' },
        { icon: icons.fastag, text: 'FASTag low\nbalance alerts', activeColor: '#10B981' },
        { icon: icons.calendar, text: 'PUCC expiry\nreminders' },
      ],
      graphic: { type: 'image', src: 'car', gradient: 'rgba(16, 185, 129, 0.15)' },
    },
    right: {
      title: 'Stay prepared for\nhealth emergencies',
      cards: [
        { icon: icons.heartbeat, text: 'Emergency\nservices' },
        { icon: icons.card, text: 'Create\nABHA cards' },
        { icon: icons.heart, text: 'Analyse\nhealth policy', activeColor: '#EC4899' },
      ],
      graphic: { type: 'image', src: 'health', gradient: 'rgba(236, 72, 153, 0.1)' },
    },
  },
  android: {
    left: {
      title: 'Lightning fast\nclaim tracking',
      cards: [
        { icon: icons.camera, text: 'AI damage\nscanning' },
        { icon: icons.pulse, text: 'Live claim\nstatus', activeColor: '#3B82F6' },
        { icon: icons.chat, text: 'Direct agent\nchat' },
      ],
      graphic: { type: 'none' },
    },
    right: {
      title: 'Automated\napprovals',
      cards: [
        { icon: icons.shield, text: 'Fraud\ndetection' },
        { icon: icons.smile, text: 'Instant\nsettlements' },
      ],
      graphic: { type: 'none' },
    },
  },
  web: {
    left: {
      title: 'Enterprise core\nmetrics',
      cards: [
        { icon: icons.barChart, text: 'Live portfolio\nanalytics', activeColor: '#8B5CF6' },
        { icon: icons.users, text: 'Manage family\nplans' },
        { icon: icons.heartbeat, text: 'Risk profile\ntracking' },
      ],
      graphic: { type: 'none' },
    },
    right: {
      title: 'Integrated document\nmanagement',
      cards: [
        { icon: icons.download, text: 'Bulk tax\nreceipts' },
        { icon: icons.file, text: 'Core policy\nfiles' },
      ],
      graphic: { type: 'none' },
    },
  },
}

const graphicMap: Record<string, string> = { car: carImg, health: healthImg }

/* ─── Animation Variants ─── */
const panelVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.05 },
  },
  exit: { opacity: 0, transition: { duration: 0.15 } },
}

const itemVariants = {
  hidden: { opacity: 0, y: 12, scale: 0.95 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.3, ease: [0.25, 1, 0.5, 1] as [number, number, number, number] } },
}

const contentVariants = {
  initial: { opacity: 0, scale: 0.97 },
  animate: { opacity: 1, scale: 1, transition: { duration: 0.35, ease: [0.25, 1, 0.5, 1] as [number, number, number, number] } },
  exit: { opacity: 0, scale: 0.97, transition: { duration: 0.15 } },
}

/* ─── Mini Card Component ─── */
function MiniCardItem({ icon, text, activeColor }: MiniCard) {
  const hasBorder = !!activeColor
  return (
    <motion.div
      variants={itemVariants}
      className="flex flex-col items-center text-center p-4 rounded-2xl cursor-pointer hover:-translate-y-0.5 hover:shadow-lg transition-all duration-200"
      style={{
        background: hasBorder ? `${activeColor}10` : '#FFFFFF',
        border: `1px solid ${hasBorder ? activeColor : '#E2E8F0'}`,
      }}
    >
      <div className="mb-2.5" style={{ color: activeColor || '#334155' }}>
        {icon}
      </div>
      <p className="text-[13px] font-semibold text-gray-800 leading-tight whitespace-pre-line">{text}</p>
    </motion.div>
  )
}

/* ─── Side Panel Component ─── */
function SidePanel({ data, direction }: { data: PanelData; direction: 'left' | 'right' }) {
  return (
    <motion.div
      variants={panelVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="bg-white rounded-[32px] p-8 relative overflow-hidden shadow-[0_20px_40px_rgba(0,0,0,0.05)] hover:-translate-y-1 transition-transform duration-300 h-full flex flex-col"
    >
      <motion.h3
        variants={itemVariants}
        className="font-display font-bold text-xl md:text-2xl mb-7 leading-snug whitespace-pre-line"
      >
        {data.title}
      </motion.h3>
      <div className="grid grid-cols-2 gap-3 relative z-10">
        {data.cards.map((card, i) => (
          <MiniCardItem key={i} {...card} />
        ))}
      </div>
      {data.graphic && data.graphic.type === 'image' && (
        <>
          <div
            className="absolute bottom-0 left-0 right-0 h-[180px] rounded-b-[32px]"
            style={{ background: `linear-gradient(180deg, transparent, ${data.graphic.gradient})` }}
          />
          <motion.img
            src={graphicMap[data.graphic.src]}
            className={cn(
              'absolute bottom-4 w-[200px] object-contain z-[2]',
              direction === 'left' ? 'left-4' : 'right-4'
            )}
            alt=""
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5, ease: [0.25, 1, 0.5, 1] }}
          />
        </>
      )}
    </motion.div>
  )
}

/* ─── Device Screen Content ─── */
function IOSContent() {
  return (
    <div className="h-full flex flex-col p-5 pt-8" style={{ background: 'linear-gradient(to bottom, #F8FAFC, #FFFFFF 40%)' }}>
      <div className="flex justify-between items-center mb-1 text-[10px] text-gray-400 font-medium">
        <span>9:41</span>
        <div className="flex gap-1 items-center"><span>LTE</span><span className="text-green-500">●</span></div>
      </div>
      <p className="text-xl font-display font-bold my-4">My Policies</p>
      <motion.div
        className="bg-white rounded-xl p-4 shadow-[0_4px_20px_rgba(0,0,0,0.06)]"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.4, ease: [0.25, 1, 0.5, 1] }}
      >
        <div className="flex justify-between items-start mb-3">
          <div>
            <p className="font-semibold text-sm">Tesla Model 3</p>
            <p className="text-xs text-gray-400">Comprehensive</p>
          </div>
          <span className="bg-green-50 text-green-500 text-[10px] font-semibold px-2 py-0.5 rounded-full">Active</span>
        </div>
        <div className="bg-purple-50 rounded-lg p-3 mt-2">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-gray-500">Renewal</span>
            <span className="font-semibold">24 days left</span>
          </div>
          <div className="w-full bg-purple-200 rounded-full h-1.5 mt-1 overflow-hidden">
            <div className="bg-purple-500 h-1.5 rounded-full" style={{ animation: 'fillBar 1.5s ease-out 0.4s both' }} />
          </div>
        </div>
      </motion.div>
      <div className="flex-1" />
      <motion.button
        className="w-full bg-[#111] text-white text-sm font-semibold py-3 rounded-xl hover:bg-[#222] transition-colors"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
      >
        Renew Now
      </motion.button>
    </div>
  )
}

function AndroidContent() {
  return (
    <div className="h-full flex flex-col p-5 pt-8 bg-[#FAFAFA]">
      <div className="flex justify-between items-center mb-1 text-[10px] text-gray-400 font-medium">
        <span>12:00</span>
        <div className="flex gap-1 items-center"><span>5G</span><span className="text-green-500">●</span></div>
      </div>
      <p className="text-xl font-display font-bold my-4">File a Claim</p>
      <motion.div
        className="bg-gray-200 rounded-xl flex-1 relative overflow-hidden flex items-center justify-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.15 }}
      >
        <div className="text-center text-gray-500 text-xs">
          <svg className="mx-auto mb-2" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" /><circle cx="12" cy="13" r="4" />
          </svg>
          AI Damage Scanning
        </div>
        <div className="absolute left-0 right-0 h-0.5 bg-blue-500/60" style={{ animation: 'scanMove 2s linear infinite' }} />
      </motion.div>
      <div className="flex gap-2 mt-4">
        {['Upload', 'AI Review', 'Approved!'].map((step, i) => (
          <motion.div
            key={step}
            className={cn(
              'flex-1 text-center text-[10px] font-semibold py-2.5 rounded-lg',
              i === 0 ? 'bg-blue-500 text-white' : i === 1 ? 'bg-blue-50 text-blue-500' : 'bg-gray-100 text-gray-400'
            )}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 + i * 0.08 }}
          >
            {step}
          </motion.div>
        ))}
      </div>
    </div>
  )
}

function WebContent() {
  return (
    <div className="h-full flex flex-col overflow-hidden bg-white">
      <div className="flex items-center gap-2 px-3 py-2 border-b border-gray-100 bg-gray-50 shrink-0">
        <div className="flex gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
          <span className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
          <span className="w-2.5 h-2.5 rounded-full bg-green-400" />
        </div>
        <div className="flex-1 bg-white rounded text-[10px] text-gray-400 px-2 py-1 text-center border border-gray-100">
          insureone.com/dashboard
        </div>
      </div>
      <div className="flex flex-1 min-h-0">
        <div className="w-14 bg-gray-50 border-r border-gray-100 p-2 space-y-2 shrink-0">
          {[...Array(5)].map((_, i) => (
            <div key={i} className={cn('w-full aspect-square rounded', i === 0 ? 'bg-purple-200' : 'bg-gray-200')} />
          ))}
        </div>
        <div className="flex-1 p-4 overflow-hidden">
          <div className="h-2.5 w-28 bg-gray-200 rounded mb-4" />
          <div className="grid grid-cols-3 gap-2 mb-4">
            {['bg-purple-100', 'bg-blue-100', 'bg-green-100'].map((bg, i) => (
              <motion.div
                key={i}
                className={`${bg} rounded-lg p-3 h-14 flex items-end`}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.15 + i * 0.08, duration: 0.35, ease: [0.25, 1, 0.5, 1] }}
              >
                <div className="h-1.5 w-full bg-white/50 rounded" />
              </motion.div>
            ))}
          </div>
          <div className="bg-gray-50 rounded-lg p-3 flex-1">
            <div className="h-2 w-16 bg-gray-200 rounded mb-3" />
            <div className="flex gap-1.5 items-end h-24">
              {[60, 80, 45, 90, 70, 55, 85, 65].map((h, i) => (
                <div
                  key={i}
                  className="flex-1 bg-purple-300 rounded-t origin-bottom"
                  style={{
                    height: `${h}%`,
                    animation: `growBar 0.5s ease-out ${0.2 + i * 0.06}s both`,
                    transformOrigin: 'bottom',
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ─── Notch Component ─── */
function DeviceNotch({ device }: { device: DeviceType }) {
  if (device === 'web') return null
  return (
    <motion.div
      className="absolute top-0 left-1/2 bg-[#111] z-20"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      style={{
        transform: 'translateX(-50%)',
        ...(device === 'ios'
          ? { width: 120, height: 24, borderRadius: '0 0 16px 16px' }
          : { width: 16, height: 16, borderRadius: '50%', top: 10 }),
      }}
    />
  )
}

/* ─── Main Component ─── */
export default function AppShowcase() {
  const { activeDevice, switchDevice, devices } = useDeviceShowcase()
  const panels = sidePanelData[activeDevice]
  const frame = deviceFrame[activeDevice]

  return (
    <motion.section
      className="py-24 px-5 bg-[#EAEAEF] overflow-hidden"
      id="app-showcase"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
    >
      <div className="max-w-[1200px] mx-auto">
        {/* Header */}
        <div className="text-center mb-14">
          <motion.p
            className="text-base font-semibold text-gray-700 mb-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Even if you are not our customer
          </motion.p>
          <motion.a
            href="#"
            className="inline-block bg-[#111] text-white px-6 py-3 rounded-full font-semibold text-sm hover:-translate-y-0.5 hover:shadow-xl transition-all duration-300 mb-8"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.08 }}
          >
            Get the app
          </motion.a>

          <div className="h-4" />

          {/* Device Tabs */}
          <motion.div
            className="inline-flex bg-white/60 backdrop-blur-sm rounded-full p-1.5 gap-1 shadow-[0_4px_20px_rgba(0,0,0,0.06)]"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.12 }}
          >
            {devices.map((d) => (
              <button
                key={d}
                onClick={() => switchDevice(d)}
                className={cn(
                  'px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-300',
                  activeDevice === d
                    ? 'bg-white text-[#111] shadow-[0_2px_10px_rgba(0,0,0,0.1)]'
                    : 'text-gray-500 hover:text-gray-700'
                )}
              >
                {deviceLabels[d]}
              </button>
            ))}
          </motion.div>
        </div>

        {/* 3-Column Grid: Panel | Device | Panel — fixed 600px height */}
        <div className="hidden lg:flex gap-8 items-stretch justify-center" style={{ height: 600 }}>
          {/* Left Panel */}
          <div className="flex-1">
            <AnimatePresence mode="wait">
              <SidePanel key={`left-${activeDevice}`} data={panels.left} direction="left" />
            </AnimatePresence>
          </div>

          {/* Device Mockup — centered vertically */}
          <div className="flex items-center justify-center shrink-0">
            <motion.div
              className="bg-[#111] p-2 shadow-[0_30px_60px_rgba(0,0,0,0.18)] relative overflow-hidden"
              animate={{
                width: frame.w,
                height: frame.h,
                borderRadius: frame.radius,
              }}
              transition={{ duration: 0.5, ease: [0.25, 1, 0.5, 1] }}
            >
              <AnimatePresence mode="wait">
                <DeviceNotch key={`notch-${activeDevice}`} device={activeDevice} />
              </AnimatePresence>
              <motion.div
                className="w-full h-full overflow-hidden relative"
                animate={{ borderRadius: frame.screenRadius }}
                transition={{ duration: 0.5, ease: [0.25, 1, 0.5, 1] }}
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeDevice}
                    className="absolute inset-0"
                    variants={contentVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                  >
                    {activeDevice === 'ios' && <IOSContent />}
                    {activeDevice === 'android' && <AndroidContent />}
                    {activeDevice === 'web' && <WebContent />}
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            </motion.div>
          </div>

          {/* Right Panel */}
          <div className="flex-1">
            <AnimatePresence mode="wait">
              <SidePanel key={`right-${activeDevice}`} data={panels.right} direction="right" />
            </AnimatePresence>
          </div>
        </div>

        {/* Mobile/Tablet: stacked layout */}
        <div className="lg:hidden flex flex-col items-center gap-6">
          {/* Device */}
          <motion.div
            className="bg-[#111] p-2 shadow-[0_30px_60px_rgba(0,0,0,0.18)] relative overflow-hidden"
            animate={{
              width: Math.min(frame.w, 300),
              height: frame.h * (300 / frame.w),
              borderRadius: frame.radius * 0.8,
            }}
            transition={{ duration: 0.5, ease: [0.25, 1, 0.5, 1] }}
          >
            <AnimatePresence mode="wait">
              <DeviceNotch key={`m-notch-${activeDevice}`} device={activeDevice} />
            </AnimatePresence>
            <motion.div
              className="w-full h-full overflow-hidden relative"
              animate={{ borderRadius: frame.screenRadius * 0.8 }}
              transition={{ duration: 0.5 }}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={`m-${activeDevice}`}
                  className="absolute inset-0"
                  variants={contentVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                >
                  {activeDevice === 'ios' && <IOSContent />}
                  {activeDevice === 'android' && <AndroidContent />}
                  {activeDevice === 'web' && <WebContent />}
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </motion.div>

          {/* Panels below */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
            <AnimatePresence mode="wait">
              <SidePanel key={`m-left-${activeDevice}`} data={panels.left} direction="left" />
            </AnimatePresence>
            <AnimatePresence mode="wait">
              <SidePanel key={`m-right-${activeDevice}`} data={panels.right} direction="right" />
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.section>
  )
}
