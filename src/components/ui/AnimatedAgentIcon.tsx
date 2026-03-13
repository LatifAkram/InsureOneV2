import { motion } from 'framer-motion'
import { cn } from '@/lib/cn.ts'

interface AnimatedAgentIconProps {
    className?: string
    size?: number
}

export default function AnimatedAgentIcon({ className, size = 24 }: AnimatedAgentIconProps) {
    return (
        <div
            className={cn("relative flex items-center justify-center", className)}
            style={{ width: size, height: size }}
        >
            {/* Outer pulsing ring */}
            <motion.div
                className="absolute inset-0 rounded-full border border-purple-400"
                animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0, 0.3] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            />

            {/* Rotating segments */}
            <motion.div
                className="absolute inset-[10%] rounded-full border-[1.5px] border-indigo-400"
                style={{ borderTopColor: 'transparent', borderLeftColor: 'transparent' }}
                animate={{ rotate: 360 }}
                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            />
            <motion.div
                className="absolute inset-[10%] rounded-full border-[1.5px] border-purple-500"
                style={{ borderBottomColor: 'transparent', borderRightColor: 'transparent' }}
                animate={{ rotate: -360 }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            />

            {/* Core breathing sphere */}
            <motion.div
                className="absolute inset-[25%] bg-gradient-to-tr from-indigo-500 to-purple-600 rounded-full shadow-[0_0_12px_rgba(139,92,246,0.8)]"
                animate={{ scale: [1, 0.85, 1] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            />

            {/* Inner spark */}
            <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-[15%] h-[15%] bg-white rounded-full shadow-[0_0_8px_rgba(255,255,255,1)]" />
            </div>
        </div>
    )
}
