import { motion } from 'framer-motion'

const platforms = [
  {
    title: 'PolicyCenter',
    description: 'End-to-end policy management with AI-driven underwriting and seamless renewals.',
    color: '#8B5CF6',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8B5CF6" strokeWidth="2">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" />
      </svg>
    ),
  },
  {
    title: 'BillingCenter',
    description: 'Flexible payment plans, automated invoicing, and transparent transaction tracking.',
    color: '#3B82F6',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#3B82F6" strokeWidth="2">
        <rect x="2" y="5" width="20" height="14" rx="2" /><line x1="2" y1="10" x2="22" y2="10" />
      </svg>
    ),
  },
  {
    title: 'ClaimCenter',
    description: 'Instant FNOL processing, intelligent routing, and rapid claim settlements.',
    color: '#10B981',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
  },
]

export default function PlatformSection() {
  return (
    <section className="relative py-24 px-5 bg-[#0f172a] overflow-hidden" id="platform-section">
      <video
        src="/videos/platform-bg.mp4"
        autoPlay
        muted
        loop
        playsInline
        className="absolute inset-0 w-full h-full object-cover opacity-[0.15]"
      />
      <div className="relative max-w-[1200px] mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <span className="inline-block bg-white/10 text-white/80 text-sm font-semibold px-4 py-1.5 rounded-full mb-6">
            Enterprise Grade
          </span>
          <h2 className="font-display text-3xl md:text-5xl font-bold text-white mb-4">
            Powered by{' '}
            <span className="bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
              Guidewire
            </span>
          </h2>
          <p className="text-white/50 max-w-lg mx-auto mb-16">
            Enterprise-grade insurance core system powering millions of policies worldwide.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {platforms.map((p, i) => (
            <motion.div
              key={p.title}
              className="glass-dark rounded-2xl p-8 text-left hover:bg-white/[0.06] hover:-translate-y-1 transition-all duration-300"
              initial={{ opacity: 0, y: 40, scale: 0.95 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ delay: i * 0.15, duration: 0.5, ease: [0.25, 1, 0.5, 1] }}
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center mb-5"
                style={{ background: `${p.color}15` }}
              >
                {p.icon}
              </div>
              <h3 className="font-display text-xl font-bold text-white mb-3">{p.title}</h3>
              <p className="text-white/50 text-sm leading-relaxed">{p.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
