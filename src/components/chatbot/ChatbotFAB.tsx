import { useChatbotStore } from '@/stores/chatbot.store.ts'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import AnimatedAgentIcon from '@/components/ui/AnimatedAgentIcon.tsx'

export default function ChatbotFAB() {
  const { isOpen, toggleChat } = useChatbotStore()

  return (
    <motion.button
      initial={{ scale: 0, opacity: 0, y: 50 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.2 }}
      onClick={toggleChat}
      className="fixed bottom-6 right-6 z-[1000] w-14 h-14 rounded-full bg-gradient-to-br from-indigo-600 via-purple-600 to-fuchsia-600 text-white flex items-center justify-center shadow-[0_8px_30px_rgb(147,51,234,0.4)] hover:scale-110 hover:shadow-[0_15px_40px_rgb(147,51,234,0.6)] transition-all duration-500 overflow-hidden group border border-white/20"
    >
      <div className="absolute inset-0 bg-white/20 blur-xl scale-0 group-hover:scale-[2] transition-transform duration-700 rounded-full" />
      <AnimatePresence mode="wait">
        {isOpen ? (
          <motion.div
            key="x-icon"
            initial={{ opacity: 0, scale: 0.8, rotate: -90 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.8, rotate: 90 }}
            transition={{ duration: 0.3 }}
            className="relative z-10"
          >
            <X size={28} className="text-white group-hover:rotate-90 transition-transform duration-300" strokeWidth={2} />
          </motion.div>
        ) : (
          <motion.div
            key="agent-icon"
            initial={{ opacity: 0, scale: 0.8, rotate: 90 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.8, rotate: -90 }}
            transition={{ duration: 0.3 }}
            className="relative z-10"
          >
            <AnimatedAgentIcon size={28} className="text-white group-hover:scale-110 transition-transform duration-300" />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.button>
  )
}
