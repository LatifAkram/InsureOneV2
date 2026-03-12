export type MessageSender = 'user' | 'bot'

export interface ChatMessage {
  id: string
  sender: MessageSender
  content: string
  timestamp: number
}

export interface QuickReply {
  label: string
  message: string
}
