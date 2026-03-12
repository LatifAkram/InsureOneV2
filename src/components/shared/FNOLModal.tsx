import Modal from '@/components/ui/Modal.tsx'
import Select from '@/components/ui/Select.tsx'
import Input from '@/components/ui/Input.tsx'
import Textarea from '@/components/ui/Textarea.tsx'
import Button from '@/components/ui/Button.tsx'
import { useNotificationStore } from '@/stores/notification.store.ts'

interface FNOLModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function FNOLModal({ isOpen, onClose }: FNOLModalProps) {
  const addNotification = useNotificationStore((s) => s.addNotification)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const claimId = `CLM-2025-${Math.floor(Math.random() * 9000 + 1000)}`
    addNotification(`FNOL submitted successfully! Claim ID: ${claimId}`)
    onClose()
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="File New Claim (FNOL)">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Select
          label="Select Policy"
          id="fnol-policy"
          options={[
            { value: '', label: 'Choose policy...' },
            { value: 'auto', label: 'Auto Insurance (POL-2024-1847)' },
            { value: 'health', label: 'Health Insurance (POL-2024-1623)' },
          ]}
          required
        />
        <Input label="Incident Date" id="fnol-date" type="date" required />
        <Textarea label="Description of Incident" id="fnol-desc" placeholder="What happened?" required />
        <Button type="submit" className="w-full !rounded-xl">Submit Claim</Button>
      </form>
    </Modal>
  )
}
