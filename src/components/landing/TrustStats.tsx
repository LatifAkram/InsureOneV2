import { useScrollReveal, useAnimatedCounter } from '@/hooks/index.ts'
import { motion } from 'framer-motion'

const stats = [
  { target: 2.5, suffix: 'M+', label: 'Active Policies', decimals: 1 },
  { target: 98, suffix: '%', label: 'Claims Settled', decimals: 0 },
  { target: 4.9, suffix: '★', label: 'App Rating', decimals: 1 },
  { target: 24, suffix: '/7', label: 'AI Support', decimals: 0 },
]

function StatBlock({ target, suffix, label, decimals, enabled, index }: {
  target: number; suffix: string; label: string; decimals: number; enabled: boolean; index: number
}) {
  const value = useAnimatedCounter(target, { decimals, enabled })

  return (
    <motion.div
      className="text-center"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1, duration: 0.5, ease: [0.25, 1, 0.5, 1] }}
    >
      <div className="font-display text-4xl md:text-5xl font-bold tracking-tight">
        {value}<span className="text-gray-400">{suffix}</span>
      </div>
      <p className="text-sm text-gray-500 mt-2 font-medium">{label}</p>
    </motion.div>
  )
}

export default function TrustStats() {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>({ threshold: 0.5 })

  return (
    <motion.section
      ref={ref}
      className="py-16 px-5"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.6 }}
    >
      <div className="max-w-[1000px] mx-auto bg-white/80 backdrop-blur-sm rounded-3xl shadow-[0_8px_40px_rgba(0,0,0,0.04)] border border-gray-100/50 p-8 md:p-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
          {stats.map((stat, i) => (
            <StatBlock key={stat.label} {...stat} enabled={isVisible} index={i} />
          ))}
        </div>
      </div>
    </motion.section>
  )
}
