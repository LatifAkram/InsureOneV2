import { motion, AnimatePresence } from 'framer-motion'
import { useNotificationStore } from '@/stores/notification.store.ts'

export default function NotificationToast() {
  const notifications = useNotificationStore((s) => s.notifications)
  const removeNotification = useNotificationStore((s) => s.removeNotification)

  return (
    <div className="fixed top-20 right-8 z-[2000] flex flex-col gap-2">
      <AnimatePresence>
        {notifications.map((n) => (
          <motion.div
            key={n.id}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-gray-900 text-white px-6 py-4 rounded-xl text-sm font-medium shadow-xl max-w-[400px] cursor-pointer"
            onClick={() => removeNotification(n.id)}
          >
            {n.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
