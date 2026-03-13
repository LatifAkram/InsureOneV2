import { create } from 'zustand'
import { nanoid } from 'nanoid'
import type { ChatMessage, ChatAttachment, TransferAgent } from '@/types/index.ts'
import { apiMultipart } from '@/lib/api-client.ts'

interface ChatResponse {
  reply: string
  conversationId: string
  attachments?: ChatAttachment[]
  isTransfer?: boolean
  transferAgent?: TransferAgent
}

interface ChatbotStore {
  isOpen: boolean
  messages: ChatMessage[]
  isTyping: boolean
  conversationId: string | null
  pendingFiles: File[]
  toggleChat: () => void
  closeChat: () => void
  sendMessage: (text: string, files?: File[]) => void
  resetConversation: () => void
  setPendingFiles: (files: File[]) => void
  removePendingFile: (index: number) => void
  clearPendingFiles: () => void
}

export const useChatbotStore = create<ChatbotStore>((set, get) => ({
  isOpen: false,
  messages: [],
  isTyping: false,
  conversationId: null,
  pendingFiles: [],

  toggleChat: () => set((s) => ({ isOpen: !s.isOpen })),
  closeChat: () => set({ isOpen: false }),

  resetConversation: () =>
    set({ messages: [], conversationId: null, isTyping: false, pendingFiles: [] }),

  setPendingFiles: (files: File[]) => set({ pendingFiles: files }),
  removePendingFile: (index: number) =>
    set((s) => ({ pendingFiles: s.pendingFiles.filter((_, i) => i !== index) })),
  clearPendingFiles: () => set({ pendingFiles: [] }),

  sendMessage: async (text: string, files?: File[]) => {
    const userMsg: ChatMessage = {
      id: nanoid(),
      sender: 'user',
      content: text,
      timestamp: Date.now(),
      ...(files?.length
        ? {
            attachments: files.map((f) => ({
              type: (f.type.startsWith('image/') ? 'image' : 'file') as ChatAttachment['type'],
              url: URL.createObjectURL(f),
              filename: f.name,
              size: f.size,
            })),
          }
        : {}),
    }

    set((s) => ({
      messages: [...s.messages, userMsg],
      isTyping: true,
      pendingFiles: [],
    }))

    try {
      const { conversationId } = get()
      const formData = new FormData()
      formData.append('message', text)
      if (conversationId) formData.append('conversationId', conversationId)
      files?.forEach((f) => formData.append('files', f))

      const result = await apiMultipart<ChatResponse>('/chat/message', formData)

      const botMsg: ChatMessage = {
        id: nanoid(),
        sender: 'bot',
        content: result.reply,
        timestamp: Date.now(),
        attachments: result.attachments,
        isTransfer: result.isTransfer,
        transferAgent: result.transferAgent,
      }

      set((s) => ({
        messages: [...s.messages, botMsg],
        isTyping: false,
        conversationId: result.conversationId,
      }))
    } catch {
      const errorMsg: ChatMessage = {
        id: nanoid(),
        sender: 'bot',
        content:
          "I'm sorry, I'm having trouble connecting right now. Please try again in a moment.",
        timestamp: Date.now(),
      }

      set((s) => ({
        messages: [...s.messages, errorMsg],
        isTyping: false,
      }))
    }
  },
}))
