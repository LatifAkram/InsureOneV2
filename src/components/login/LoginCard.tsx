import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Logo from '@/components/ui/Logo.tsx'
import Input from '@/components/ui/Input.tsx'
import Button from '@/components/ui/Button.tsx'
import { useAuthStore } from '@/stores/auth.store.ts'
import { cn } from '@/lib/cn.ts'
import { ArrowLeft } from 'lucide-react'

type Mode = 'credentials' | 'otp'
type OtpStep = 'phone' | 'verify'

export default function LoginCard() {
  const [activeTab, setActiveTab] = useState<'customer' | 'agent'>('customer')
  const [mode, setMode] = useState<Mode>('credentials')
  const [otpStep, setOtpStep] = useState<OtpStep>('phone')

  // Credential fields
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')

  // OTP fields
  const [phone, setPhone] = useState('')
  const [otpCode, setOtpCode] = useState('')

  const navigate = useNavigate()
  const { login, agentLogin, sendOTP, verifyOTP, loading, error, clearError } = useAuthStore()

  // Clear error when switching tabs or modes
  useEffect(() => {
    clearError()
  }, [activeTab, mode])

  const handleCredentialSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (activeTab === 'customer') {
        await login(identifier, password)
        navigate('/dashboard/home')
      } else {
        await agentLogin(identifier, password)
        navigate('/agent/home')
      }
    } catch {
      // error is set in the store
    }
  }

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await sendOTP(phone)
      setOtpStep('verify')
    } catch {
      // error is set in the store
    }
  }

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await verifyOTP(phone, otpCode)
      navigate('/dashboard/home')
    } catch {
      // error is set in the store
    }
  }

  const switchToOtp = () => {
    setMode('otp')
    setOtpStep('phone')
    setOtpCode('')
  }

  const switchToCredentials = () => {
    setMode('credentials')
    setOtpStep('phone')
    setOtpCode('')
    setPhone('')
  }

  return (
    <motion.div
      className="w-full max-w-[420px] glass rounded-2xl p-8 shadow-lg"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
    >
      <div className="mb-6 flex items-center justify-between">
        <Logo size="sm" />
        <button
          onClick={() => navigate('/')}
          className="text-sm font-semibold text-gray-500 hover:text-purple-600 flex items-center gap-1.5 transition-colors"
        >
          <ArrowLeft size={16} /> Back
        </button>
      </div>

      <h1 className="font-display text-2xl font-bold mb-1">Welcome back</h1>
      <p className="text-sm text-text-muted mb-6">Sign in to your InsureOne dashboard</p>

      {/* Tabs */}
      <div className="flex bg-gray-100 rounded-xl p-1 mb-6">
        {(['customer', 'agent'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => {
              setActiveTab(tab)
              if (tab === 'agent') switchToCredentials()
            }}
            className={cn(
              'flex-1 py-2 text-sm font-medium rounded-lg transition-all duration-200',
              activeTab === tab ? 'bg-white text-text-main shadow-sm' : 'text-text-muted'
            )}
          >
            {tab === 'customer' ? 'Customer Login' : 'Agent Portal'}
          </button>
        ))}
      </div>

      {/* Error message */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600"
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Customer tab - credentials mode */}
      {activeTab === 'customer' && mode === 'credentials' && (
        <form onSubmit={handleCredentialSubmit} className="space-y-4">
          <Input
            label="Email or Username"
            id="identifier"
            type="text"
            placeholder="john@company.com or john_doe"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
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
            <a href="#" className="text-sm text-purple-600 font-medium hover:text-purple-700">
              Forgot password?
            </a>
          </div>

          <Button type="submit" loading={loading} className="w-full !rounded-xl !py-3 !bg-[#111]">
            Sign in to Dashboard
          </Button>

          <div className="flex items-center justify-center gap-4 pt-1">
            <button
              type="button"
              onClick={switchToOtp}
              className="text-sm text-purple-600 font-medium hover:text-purple-700"
            >
              Login with OTP
            </button>
          </div>
        </form>
      )}

      {/* Customer tab - OTP mode: phone input */}
      {activeTab === 'customer' && mode === 'otp' && otpStep === 'phone' && (
        <form onSubmit={handleSendOTP} className="space-y-4">
          <Input
            label="Phone Number"
            id="phone"
            type="tel"
            placeholder="+1 (555) 123-4567"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />

          <Button type="submit" loading={loading} className="w-full !rounded-xl !py-3 !bg-[#111]">
            Send OTP
          </Button>

          <div className="flex items-center justify-center pt-1">
            <button
              type="button"
              onClick={switchToCredentials}
              className="text-sm text-purple-600 font-medium hover:text-purple-700"
            >
              Back to password login
            </button>
          </div>
        </form>
      )}

      {/* Customer tab - OTP mode: verify code */}
      {activeTab === 'customer' && mode === 'otp' && otpStep === 'verify' && (
        <form onSubmit={handleVerifyOTP} className="space-y-4">
          <p className="text-sm text-text-muted mb-2">
            We sent a code to <span className="font-medium text-text-main">{phone}</span>
          </p>
          <Input
            label="Verification Code"
            id="otp"
            type="text"
            placeholder="Enter 6-digit code"
            value={otpCode}
            onChange={(e) => setOtpCode(e.target.value)}
            required
          />

          <Button type="submit" loading={loading} className="w-full !rounded-xl !py-3 !bg-[#111]">
            Verify & Sign In
          </Button>

          <div className="flex items-center justify-center gap-4 pt-1">
            <button
              type="button"
              onClick={() => setOtpStep('phone')}
              className="text-sm text-purple-600 font-medium hover:text-purple-700"
            >
              Change phone number
            </button>
            <button
              type="button"
              onClick={() => sendOTP(phone).catch(() => { })}
              className="text-sm text-text-muted font-medium hover:text-text-main"
            >
              Resend code
            </button>
          </div>
        </form>
      )}

      {/* Agent tab - credentials only */}
      {activeTab === 'agent' && (
        <form onSubmit={handleCredentialSubmit} className="space-y-4">
          <Input
            label="Email address"
            id="agent-email"
            type="email"
            placeholder="agent@insureone.com"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            required
          />
          <Input
            label="Password"
            id="agent-password"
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
            <a href="#" className="text-sm text-purple-600 font-medium hover:text-purple-700">
              Forgot password?
            </a>
          </div>

          <Button type="submit" loading={loading} className="w-full !rounded-xl !py-3 !bg-[#111]">
            Sign in to Agent Portal
          </Button>
        </form>
      )}

      <p className="text-center text-sm text-text-muted mt-6">
        New to InsureOne?{' '}
        <button
          onClick={() => navigate('/register')}
          className="text-purple-600 font-semibold hover:text-purple-700"
        >
          Create Account
        </button>
      </p>
    </motion.div>
  )
}
