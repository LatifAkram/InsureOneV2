import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import Logo from '@/components/ui/Logo.tsx'
import Input from '@/components/ui/Input.tsx'
import Button from '@/components/ui/Button.tsx'
import { useAuthStore } from '@/stores/auth.store.ts'
import { cn } from '@/lib/cn.ts'

export default function LoginCard() {
  const [activeTab, setActiveTab] = useState<'customer' | 'agent'>('customer')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const login = useAuthStore((s) => s.login)
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    await login(email, password)
    navigate('/dashboard/home')
  }

  return (
    <motion.div
      className="w-full max-w-[420px] glass rounded-2xl p-8 shadow-lg"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
    >
      <div className="mb-8">
        <Logo size="sm" />
      </div>

      <h1 className="font-display text-2xl font-bold mb-1">Welcome back</h1>
      <p className="text-sm text-text-muted mb-6">Sign in to your Guidewire dashboard</p>

      <div className="flex bg-gray-100 rounded-xl p-1 mb-6">
        {(['customer', 'agent'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              'flex-1 py-2 text-sm font-medium rounded-lg transition-all duration-200',
              activeTab === tab ? 'bg-white text-text-main shadow-sm' : 'text-text-muted'
            )}
          >
            {tab === 'customer' ? 'Customer Login' : 'Agent Portal'}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Email address"
          id="email"
          type="email"
          placeholder={activeTab === 'customer' ? 'john@company.com' : 'agent@insureone.com'}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Input
          label="Password"
          id="password"
          type="password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 text-sm text-text-muted cursor-pointer">
            <input type="checkbox" className="rounded accent-purple-600" />
            Remember me
          </label>
          <a href="#" className="text-sm text-purple-600 font-medium hover:text-purple-700">Forgot password?</a>
        </div>

        <Button type="submit" loading={loading} className="w-full !rounded-xl !py-3 !bg-[#111]">
          Sign in to Dashboard
        </Button>
      </form>

      <p className="text-center text-sm text-text-muted mt-6">
        New to InsureOne?{' '}
        <a href="#" className="text-purple-600 font-semibold">Contact sales</a>
      </p>
    </motion.div>
  )
}
