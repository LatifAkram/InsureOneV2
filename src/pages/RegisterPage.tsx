import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import AnimatedBlobs from '@/components/login/AnimatedBlobs.tsx'
import ParticleCanvas from '@/components/login/ParticleCanvas.tsx'
import Logo from '@/components/ui/Logo.tsx'
import Input from '@/components/ui/Input.tsx'
import Button from '@/components/ui/Button.tsx'
import { useAuthStore } from '@/stores/auth.store.ts'

export default function RegisterPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [address, setAddress] = useState('')
  const [city, setCity] = useState('')
  const [state, setState] = useState('')
  const [zip, setZip] = useState('')
  const [localError, setLocalError] = useState<string | null>(null)

  const navigate = useNavigate()
  const { register, loading, error, clearError } = useAuthStore()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLocalError(null)
    clearError()

    if (password !== confirmPassword) {
      setLocalError('Passwords do not match')
      return
    }

    if (!email && !username) {
      setLocalError('Please provide at least an email or username')
      return
    }

    try {
      await register({
        name,
        ...(email && { email }),
        ...(username && { username }),
        ...(phone && { phone }),
        password,
        ...(address && { address }),
        ...(city && { city }),
        ...(state && { state }),
        ...(zip && { zip }),
      })
      navigate('/dashboard/home')
    } catch {
      // error is set in the store
    }
  }

  const displayError = localError || error

  return (
    <div className="min-h-screen flex items-center justify-center px-5 py-10 bg-app relative">
      <AnimatedBlobs />
      <ParticleCanvas />

      <motion.div
        className="w-full max-w-[480px] glass rounded-2xl p-8 shadow-lg relative z-10"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
      >
        <div className="mb-8">
          <Logo size="sm" />
        </div>

        <h1 className="font-display text-2xl font-bold mb-1">Create your account</h1>
        <p className="text-sm text-text-muted mb-6">Join InsureOne and manage your insurance</p>

        <AnimatePresence>
          {displayError && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600"
            >
              {displayError}
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Full Name *"
            id="name"
            type="text"
            placeholder="John Doe"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Email"
              id="email"
              type="email"
              placeholder="john@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Input
              label="Username"
              id="username"
              type="text"
              placeholder="john_doe"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          <Input
            label="Phone"
            id="phone"
            type="tel"
            placeholder="+1 (555) 123-4567"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Password *"
              id="password"
              type="password"
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <Input
              label="Confirm Password *"
              id="confirmPassword"
              type="password"
              placeholder="Confirm password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <div className="border-t border-gray-200 pt-4 mt-2">
            <p className="text-xs text-text-light uppercase tracking-wider font-semibold mb-3">
              Address (Optional)
            </p>
            <div className="space-y-4">
              <Input
                label="Street Address"
                id="address"
                type="text"
                placeholder="123 Main Street"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
              <div className="grid grid-cols-3 gap-4">
                <Input
                  label="City"
                  id="city"
                  type="text"
                  placeholder="City"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
                <Input
                  label="State"
                  id="state"
                  type="text"
                  placeholder="State"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                />
                <Input
                  label="ZIP"
                  id="zip"
                  type="text"
                  placeholder="12345"
                  value={zip}
                  onChange={(e) => setZip(e.target.value)}
                />
              </div>
            </div>
          </div>

          <Button type="submit" loading={loading} className="w-full !rounded-xl !py-3 !bg-[#111]">
            Create Account
          </Button>
        </form>

        <p className="text-center text-sm text-text-muted mt-6">
          Already have an account?{' '}
          <button
            onClick={() => navigate('/login')}
            className="text-purple-600 font-semibold hover:text-purple-700"
          >
            Sign in
          </button>
        </p>
      </motion.div>
    </div>
  )
}
