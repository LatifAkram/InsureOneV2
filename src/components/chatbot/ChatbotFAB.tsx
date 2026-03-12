import { useChatbotStore } from '@/stores/chatbot.store.ts'

export default function ChatbotFAB() {
  const { isOpen, toggleChat } = useChatbotStore()

  if (isOpen) return null

  return (
    <button
      onClick={toggleChat}
      className="fixed bottom-8 right-8 z-[1000] w-[60px] h-[60px] rounded-full bg-gradient-to-br from-purple-500 to-purple-700 text-white flex items-center justify-center shadow-glow hover:scale-105 hover:shadow-xl transition-all duration-300"
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    </button>
  )
}
