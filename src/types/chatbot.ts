export type MessageSender = 'user' | 'bot'

export interface ChatAttachment {
  type: 'pdf' | 'docx' | 'image' | 'file'
  url: string
  filename: string
  size?: number
}

export interface TransferAgent {
  name: string
  title: string
  phone: string
  email: string
  status: 'connecting' | 'connected'
}

export interface ChatMessage {
  id: string
  sender: MessageSender
  content: string
  timestamp: number
  attachments?: ChatAttachment[]
  isTransfer?: boolean
  transferAgent?: TransferAgent
}

export interface QuickReply {
  label: string
  message: string
}
