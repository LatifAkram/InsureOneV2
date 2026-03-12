import Modal from '@/components/ui/Modal.tsx'
import qrImg from '@/assets/qr/mobile_qr.png'
import { motion } from 'framer-motion'

interface QRModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function QRModal({ isOpen, onClose }: QRModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Mobile Experience">
      <div className="text-center">
        {/* QR with scanning animation */}
        <div className="relative w-[220px] h-[220px] mx-auto mb-6">
          {/* Corner brackets */}
          <div className="absolute inset-0">
            <span className="absolute top-0 left-0 w-6 h-6 border-t-[3px] border-l-[3px] border-purple-500 rounded-tl-lg" />
            <span className="absolute top-0 right-0 w-6 h-6 border-t-[3px] border-r-[3px] border-purple-500 rounded-tr-lg" />
            <span className="absolute bottom-0 left-0 w-6 h-6 border-b-[3px] border-l-[3px] border-purple-500 rounded-bl-lg" />
            <span className="absolute bottom-0 right-0 w-6 h-6 border-b-[3px] border-r-[3px] border-purple-500 rounded-br-lg" />
          </div>
          {/* QR image */}
          <img src={qrImg} className="w-[200px] h-[200px] mx-auto mt-[10px] rounded-lg" alt="QR Code" />
          {/* Scanning line */}
          <motion.div
            className="absolute left-3 right-3 h-[2px] rounded-full"
            style={{
              background: 'linear-gradient(90deg, transparent, #8B5CF6, #8B5CF6, transparent)',
              boxShadow: '0 0 12px rgba(139, 92, 246, 0.5)',
            }}
            animate={{ top: ['10px', '210px', '10px'] }}
            transition={{ duration: 2.5, ease: 'easeInOut', repeat: Infinity }}
          />
        </div>

        {/* Pulsing dot + label */}
        <div className="flex items-center justify-center gap-2 mb-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500" />
          </span>
          <span className="text-sm font-medium text-gray-700">Scan from your mobile</span>
        </div>
        <p className="text-xs text-gray-400">Point your phone camera at the QR code</p>
      </div>
    </Modal>
  )
}
