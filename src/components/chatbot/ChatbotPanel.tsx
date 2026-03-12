import { useRef, useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useChatbotStore } from '@/stores/chatbot.store.ts'
import { cn } from '@/lib/cn.ts'

const quickReplies = [
  { label: 'Track Claim', message: 'Check claim status' },
  { label: 'Payment Info', message: 'When is my payment due?' },
  { label: 'File Claim', message: 'File a new claim' },
]

export default function ChatbotPanel() {
  const { isOpen, messages, isTyping, toggleChat, sendMessage } = useChatbotStore()
  const [input, setInput] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  const handleSend = () => {
    if (!input.trim()) return
    sendMessage(input.trim())
    setInput('')
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSend()
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed bottom-8 right-8 z-[1001] w-[380px] max-w-[90vw] bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col"
          style={{ height: '520px' }}
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-purple-600 to-purple-700 text-white">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center relative">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-400 rounded-full border-2 border-purple-600" />
              </div>
              <div>
                <strong className="text-sm">Guidewire Agent</strong>
                <p className="text-[11px] text-white/70">Online &bull; Powered by AI</p>
              </div>
            </div>
            <button onClick={toggleChat} className="hover:bg-white/10 rounded-lg p-1.5 transition-colors">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
            {/* Welcome message */}
            {messages.length === 0 && (
              <div className="flex gap-2">
                <div className="bg-gray-100 rounded-2xl rounded-bl-md px-4 py-3 text-sm max-w-[85%] leading-relaxed">
                  <span dangerouslySetInnerHTML={{
                    __html: "Hello John! 👋 I'm your AI assistant.<br><br>I can help you with policy details, track claims, or process payments. What do you need today?"
                  }} />
                </div>
              </div>
            )}

            {messages.map((msg) => (
              <div key={msg.id} className={cn('flex gap-2', msg.sender === 'user' && 'justify-end')}>
                <div
                  className={cn(
                    'rounded-2xl px-4 py-3 text-sm max-w-[85%] leading-relaxed',
                    msg.sender === 'user'
                      ? 'bg-purple-600 text-white rounded-br-md'
                      : 'bg-gray-100 text-text-main rounded-bl-md'
                  )}
                  dangerouslySetInnerHTML={{ __html: msg.content }}
                />
              </div>
            ))}

            {isTyping && (
              <div className="flex gap-2">
                <div className="bg-gray-100 rounded-2xl rounded-bl-md px-4 py-3 flex gap-1">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className="w-2 h-2 bg-text-light rounded-full"
                      style={{ animation: `type 1.4s infinite ${i * 0.2}s` }}
                    />
                  ))}
                </div>
              </div>
            )}

            {messages.length === 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {quickReplies.map((qr) => (
                  <button
                    key={qr.label}
                    onClick={() => sendMessage(qr.message)}
                    className="px-3 py-1.5 bg-purple-50 text-purple-600 text-xs font-semibold rounded-full hover:bg-purple-100 transition-colors"
                  >
                    {qr.label}
                  </button>
                ))}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="border-t border-gray-100 px-4 py-3 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything about your insurance..."
              className="flex-1 bg-gray-50 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20"
            />
            <button
              onClick={handleSend}
              className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center text-white hover:bg-purple-700 transition-colors"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
