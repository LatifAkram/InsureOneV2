import { create } from 'zustand'
import { nanoid } from 'nanoid'
import type { ChatMessage } from '@/types/index.ts'
import { generateResponse } from '@/lib/chatbot-engine.ts'

interface ChatbotStore {
  isOpen: boolean
  messages: ChatMessage[]
  isTyping: boolean
  toggleChat: () => void
  closeChat: () => void
  sendMessage: (text: string) => void
}

export const useChatbotStore = create<ChatbotStore>((set) => ({
  isOpen: false,
  messages: [],
  isTyping: false,

  toggleChat: () => set((s) => ({ isOpen: !s.isOpen })),
  closeChat: () => set({ isOpen: false }),

  sendMessage: (text: string) => {
    const userMsg: ChatMessage = {
      id: nanoid(),
      sender: 'user',
      content: text,
      timestamp: Date.now(),
    }

    set((s) => ({ messages: [...s.messages, userMsg], isTyping: true }))

    const delay = 1000 + Math.random() * 800
    setTimeout(() => {
      const response = generateResponse(text)
      const botMsg: ChatMessage = {
        id: nanoid(),
        sender: 'bot',
        content: response,
        timestamp: Date.now(),
      }
      set((s) => ({
        messages: [...s.messages, botMsg],
        isTyping: false,
      }))
    }, delay)
  },
}))
