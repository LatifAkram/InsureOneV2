import { useRef, useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useChatbotStore } from '@/stores/chatbot.store.ts'
import { cn } from '@/lib/cn.ts'
import { apiDownload } from '@/lib/api-client.ts'
import type { ChatMessage, ChatAttachment } from '@/types/chatbot.ts'
import { X, RefreshCw, Paperclip, Send, PhoneCall, Mail, FileText, Loader2 } from 'lucide-react'
import AnimatedAgentIcon from '@/components/ui/AnimatedAgentIcon.tsx'

const quickReplies = [
  { label: 'My Policies', message: 'Show me all my policies' },
  { label: 'Upcoming Payments', message: 'What are my upcoming payments?' },
  { label: 'Track Claim', message: 'Check my claim status' },
  { label: 'Get a Quote', message: 'I want to get an insurance quote' },
  { label: 'Generate ID Card', message: 'Generate my insurance ID card' },
  { label: 'Talk to Agent', message: 'I want to talk to a real person' },
]

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function FileIcon({ type }: { type: ChatAttachment['type'] }) {
  if (type === 'pdf')
    return (
      <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center text-red-500 border border-red-100 shrink-0">
        <FileText size={18} className="stroke-[2.5]" />
      </div>
    )
  if (type === 'docx')
    return (
      <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-500 border border-blue-100 shrink-0">
        <FileText size={18} className="stroke-[2.5]" />
      </div>
    )
  return (
    <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 border border-gray-100 shrink-0">
      <FileText size={18} className="stroke-[2.5]" />
    </div>
  )
}

function AttachmentCard({ attachment }: { attachment: ChatAttachment }) {
  const [downloading, setDownloading] = useState(false)

  if (attachment.type === 'image') {
    return (
      <a href={attachment.url} target="_blank" rel="noopener noreferrer" className="block mt-2">
        <img
          src={attachment.url}
          alt={attachment.filename}
          className="max-w-[200px] max-h-[150px] rounded-lg border border-gray-200 object-cover"
        />
      </a>
    )
  }

  const handleDownload = async () => {
    if (downloading) return
    setDownloading(true)
    try {
      const blob = await apiDownload(attachment.url.replace('/api/v1', ''))
      const blobUrl = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = blobUrl
      a.download = attachment.filename
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(blobUrl)
    } catch {
      // fallback — open in new tab
      window.open(attachment.url, '_blank')
    } finally {
      setDownloading(false)
    }
  }

  return (
    <button
      onClick={handleDownload}
      disabled={downloading}
      className="flex items-center gap-3 mt-2 p-3 bg-white hover:bg-white rounded-2xl border border-gray-100/60 hover:border-purple-200 hover:shadow-sm transition-all max-w-[280px] group text-left"
    >
      <FileIcon type={attachment.type} />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-gray-900 truncate">{attachment.filename}</p>
        {attachment.size && (
          <p className="text-[11px] font-medium text-gray-500">{formatFileSize(attachment.size)}</p>
        )}
      </div>
      <div className="w-8 h-8 rounded-full bg-purple-50 flex items-center justify-center text-purple-600 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
        {downloading ? (
          <Loader2 size={16} className="animate-spin" />
        ) : (
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
        )}
      </div>
    </button>
  )
}

function TransferCard({ msg }: { msg: ChatMessage }) {
  const [status, setStatus] = useState<'connecting' | 'connected'>('connecting')

  useEffect(() => {
    const timer = setTimeout(() => setStatus('connected'), 3000)
    return () => clearTimeout(timer)
  }, [])

  const agent = msg.transferAgent
  if (!agent) return null

  return (
    <div className="mt-3 p-5 bg-white rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden group">
      <div className="absolute inset-0 bg-gradient-to-r from-purple-500/[0.02] to-indigo-500/[0.02] opacity-0 group-hover:opacity-100 transition-opacity" />
      <div className="relative z-10 flex items-center gap-4 mb-4">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 p-0.5 shadow-sm">
          <div className="w-full h-full bg-white rounded-[10px] flex items-center justify-center text-purple-600 font-bold text-lg">
            {agent.name[0]}
          </div>
        </div>
        <div>
          <p className="font-bold text-base text-gray-900 leading-tight block">{agent.name}</p>
          <p className="text-xs font-medium text-gray-500 mt-0.5">{agent.title}</p>
        </div>
        <div className="ml-auto bg-gray-50 px-2.5 py-1 rounded-full border border-gray-100 flex items-center gap-2">
          <span
            className={cn(
              'w-2 h-2 rounded-full',
              status === 'connecting' ? 'bg-amber-400 animate-pulse' : 'bg-emerald-500',
            )}
          />
          <span className="text-[10px] font-bold text-gray-600 uppercase tracking-wider">{status}</span>
        </div>
      </div>

      {status === 'connected' && (
        <div className="space-y-2 relative z-10">
          <a
            href={`tel:${agent.phone}`}
            className="flex items-center gap-3 px-4 py-2.5 bg-gray-50 rounded-xl hover:bg-purple-50 hover:text-purple-700 text-sm font-medium text-gray-700 transition-colors border border-transparent hover:border-purple-100"
          >
            <PhoneCall size={16} />
            {agent.phone}
          </a>
          <a
            href={`mailto:${agent.email}`}
            className="flex items-center gap-3 px-4 py-2.5 bg-gray-50 rounded-xl hover:bg-purple-50 hover:text-purple-700 text-sm font-medium text-gray-700 transition-colors border border-transparent hover:border-purple-100"
          >
            <Mail size={16} />
            {agent.email}
          </a>
        </div>
      )}
    </div>
  )
}

export default function ChatbotPanel() {
  const {
    isOpen,
    messages,
    isTyping,
    toggleChat,
    sendMessage,
    resetConversation,
    pendingFiles,
    setPendingFiles,
    removePendingFile,
    clearPendingFiles,
  } = useChatbotStore()
  const [input, setInput] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  const handleSend = () => {
    if ((!input.trim() && !pendingFiles.length) || isTyping) return
    sendMessage(input.trim() || 'Please analyze these files', pendingFiles.length ? pendingFiles : undefined)
    setInput('')
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSend()
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length) setPendingFiles([...pendingFiles, ...files])
    e.target.value = ''
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed bottom-24 right-8 z-[1001] w-[420px] max-w-[90vw] bg-white/80 backdrop-blur-3xl border border-white/60 rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.1)] overflow-hidden flex flex-col"
          style={{ height: '620px' }}
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <div className="flex items-center justify-between px-6 py-4 bg-white/60 border-b border-white/50 backdrop-blur-2xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 p-[1px] relative shadow-sm">
                <div className="w-full h-full bg-[#0a0a0a] rounded-[10px] flex items-center justify-center overflow-hidden">
                  <AnimatedAgentIcon size={32} />
                </div>
                <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-white shadow-sm" />
              </div>
              <div>
                <strong className="text-[15px] font-bold text-gray-900 leading-tight block">AI Agent</strong>
                <p className="text-[10px] font-bold text-purple-600 uppercase tracking-wider mt-0.5">Online &bull; Ready</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={resetConversation} title="Refresh Chat" className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 hover:bg-purple-50 hover:text-purple-600 transition-colors">
                <RefreshCw size={14} strokeWidth={2.5} />
              </button>
              <button onClick={toggleChat} className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors">
                <X size={16} strokeWidth={2.5} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
            {/* Welcome message */}
            {messages.length === 0 && (
              <div className="flex gap-2">
                <div className="bg-white border border-gray-100 shadow-sm rounded-2xl rounded-tl-sm px-5 py-3.5 text-sm max-w-[85%] leading-relaxed text-gray-800">
                  <span
                    dangerouslySetInnerHTML={{
                      __html:
                        "Hi there! I'm your <strong>InsureOne AI Agent</strong>.<br><br>I can help with <strong>policies, claims, billing, quotes</strong>, generate <strong>PDF documents</strong>, analyze files, and connect you with a <strong>live agent</strong>.<br><br>What can I help you with today?",
                    }}
                  />
                </div>
              </div>
            )}

            {messages.map((msg) => (
              <div key={msg.id}>
                <div className={cn('flex gap-2', msg.sender === 'user' && 'justify-end')}>
                  <div
                    className={cn(
                      'rounded-2xl px-5 py-3.5 text-sm max-w-[85%] leading-relaxed shadow-sm',
                      msg.sender === 'user'
                        ? 'bg-gradient-to-br from-purple-600 to-indigo-600 text-white rounded-br-sm'
                        : 'bg-white border border-gray-100/60 text-gray-800 rounded-tl-sm [&_table]:w-full [&_table]:text-xs [&_table]:mt-2 [&_th]:text-left [&_th]:p-2 [&_th]:border-b [&_th]:border-gray-200 [&_td]:p-2 [&_td]:border-b [&_td]:border-gray-100 [&_ul]:ml-4 [&_ul]:list-disc [&_ol]:ml-4 [&_ol]:list-decimal [&_li]:mt-1.5 [&_strong]:font-semibold [&_a]:text-purple-600 [&_a]:underline',
                    )}
                    dangerouslySetInnerHTML={{ __html: msg.content }}
                  />
                </div>

                {/* Attachments */}
                {msg.attachments?.map((att, i) => (
                  <div key={i} className={cn('mt-1', msg.sender === 'user' ? 'flex justify-end' : '')}>
                    <AttachmentCard attachment={att} />
                  </div>
                ))}

                {/* Agent transfer card */}
                {msg.isTransfer && <TransferCard msg={msg} />}
              </div>
            ))}

            {isTyping && (
              <div className="flex gap-2">
                <div className="bg-white border border-gray-100 shadow-sm rounded-2xl rounded-tl-sm px-5 py-4 flex gap-1.5">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className="w-2 h-2 bg-purple-400 rounded-full"
                      style={{ animation: `type 1.4s infinite ${i * 0.2}s` }}
                    />
                  ))}
                </div>
              </div>
            )}

            {messages.length === 0 && (
              <div className="flex flex-wrap gap-2 mt-4">
                {quickReplies.map((qr) => (
                  <button
                    key={qr.label}
                    onClick={() => sendMessage(qr.message)}
                    className="px-4 py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-bold rounded-xl transition-colors border border-purple-100 hover:border-purple-200"
                  >
                    {qr.label}
                  </button>
                ))}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Pending file preview */}
          {pendingFiles.length > 0 && (
            <div className="border-t border-gray-100 px-4 py-2 flex gap-2 overflow-x-auto">
              {pendingFiles.map((file, i) => (
                <div key={i} className="relative shrink-0 group">
                  {file.type.startsWith('image/') ? (
                    <img
                      src={URL.createObjectURL(file)}
                      alt={file.name}
                      className="w-14 h-14 rounded-lg object-cover border border-gray-200"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-lg bg-gray-100 flex flex-col items-center justify-center border border-gray-200">
                      <span className="text-[9px] font-bold text-gray-500 uppercase">
                        {file.name.split('.').pop()}
                      </span>
                    </div>
                  )}
                  <button
                    onClick={() => removePendingFile(i)}
                    className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    x
                  </button>
                  <p className="text-[8px] text-gray-500 text-center mt-0.5 truncate max-w-[56px]">
                    {file.name}
                  </p>
                </div>
              ))}
              <button
                onClick={clearPendingFiles}
                className="text-[10px] text-red-500 hover:text-red-700 self-center shrink-0 px-1"
              >
                Clear
              </button>
            </div>
          )}

          {/* Input */}
          <div className="border-t border-white/50 bg-white/60 backdrop-blur-2xl p-4 flex gap-2">
            <input type="file" ref={fileInputRef} className="hidden" multiple accept="image/*,.pdf,.doc,.docx" onChange={handleFileSelect} />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isTyping}
              title="Attach file"
              className="w-12 h-12 shrink-0 bg-white shadow-sm border border-gray-100 rounded-xl flex items-center justify-center text-gray-500 hover:text-purple-600 hover:border-purple-200 hover:shadow-md transition-all duration-300 disabled:opacity-50"
            >
              <Paperclip size={20} />
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything..."
              disabled={isTyping}
              className="flex-1 bg-white shadow-sm border border-gray-100 rounded-xl px-5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-300 transition-all duration-300 disabled:opacity-50"
            />
            <button
              onClick={handleSend}
              disabled={isTyping}
              className="w-12 h-12 shrink-0 bg-gradient-to-br from-purple-600 to-indigo-600 shadow-md shadow-purple-500/20 rounded-xl flex items-center justify-center text-white hover:from-purple-700 hover:to-indigo-700 hover:shadow-lg hover:shadow-purple-500/30 transition-all duration-300 disabled:opacity-50"
            >
              <Send size={18} className="translate-x-0.5" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
