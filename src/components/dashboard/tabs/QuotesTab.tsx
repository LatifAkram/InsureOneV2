import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Card from '@/components/ui/Card.tsx'
import Badge from '@/components/ui/Badge.tsx'
import Button from '@/components/ui/Button.tsx'
import Input from '@/components/ui/Input.tsx'
import Spinner from '@/components/ui/Spinner.tsx'
import { quotesApi } from '@/lib/api/quotes.api.ts'
import { formatCurrency, formatDate } from '@/lib/format.ts'
import { useNotificationStore } from '@/stores/notification.store.ts'
import { cn } from '@/lib/cn.ts'
import type { Quote, QuotePlan } from '@/types/index.ts'
import { Car, Home, HeartPulse, Heart, Plane, Bike, Briefcase, ChevronRight } from 'lucide-react'
import QuoteDetailView from './QuoteDetailView.tsx'

const insuranceTypes = [
  { value: 'auto', label: 'Auto Insurance', icon: <Car size={24} className="text-blue-500" strokeWidth={2} /> },
  { value: 'home', label: 'Home Insurance', icon: <Home size={24} className="text-orange-500" strokeWidth={2} /> },
  { value: 'health', label: 'Health Insurance', icon: <HeartPulse size={24} className="text-pink-500" strokeWidth={2} /> },
  { value: 'life', label: 'Life Insurance', icon: <Heart size={24} className="text-emerald-500" strokeWidth={2} /> },
  { value: 'travel', label: 'Travel Insurance', icon: <Plane size={24} className="text-sky-500" strokeWidth={2} /> },
  { value: 'bike', label: 'Bike Insurance', icon: <Bike size={24} className="text-indigo-500" strokeWidth={2} /> },
  { value: 'workers_comp', label: 'Workers Comp', icon: <Briefcase size={24} className="text-amber-500" strokeWidth={2} /> },
]

const quoteStatusBadge: Record<string, 'success' | 'warning' | 'info' | 'neutral' | 'error'> = {
  draft: 'neutral',
  pending: 'warning',
  ready: 'info',
  converted: 'success',
  expired: 'error',
}

const planColors: Record<string, { border: string; bg: string; accent: string }> = {
  Basic: { border: 'border-gray-200', bg: 'bg-gray-50', accent: 'text-gray-700' },
  Standard: { border: 'border-blue-200', bg: 'bg-blue-50', accent: 'text-blue-700' },
  Premium: { border: 'border-purple-200', bg: 'bg-purple-50', accent: 'text-purple-700' },
}

export default function QuotesTab() {
  const addNotification = useNotificationStore((s) => s.addNotification)

  const [quotes, setQuotes] = useState<Quote[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedQuoteId, setSelectedQuoteId] = useState<string | null>(null)

  // Wizard state
  const [wizardOpen, setWizardOpen] = useState(false)
  const [wizardStep, setWizardStep] = useState(1)
  const [selectedType, setSelectedType] = useState('')
  const [profileData, setProfileData] = useState({ fullName: '', age: '', zipCode: '', coverageAmount: '' })
  const [wizardLoading, setWizardLoading] = useState(false)
  const [generatedQuote, setGeneratedQuote] = useState<Quote | null>(null)
  const [convertingPlanId, setConvertingPlanId] = useState<string | null>(null)

  const fetchQuotes = async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await quotesApi.list()
      setQuotes(res.quotes)
    } catch (err) {
      setError((err as Error).message || 'Failed to load quotes')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchQuotes()
  }, [])

  const handleStartWizard = () => {
    setWizardOpen(true)
    setWizardStep(1)
    setSelectedType('')
    setProfileData({ fullName: '', age: '', zipCode: '', coverageAmount: '' })
    setGeneratedQuote(null)
  }

  const handleSelectType = (type: string) => {
    setSelectedType(type)
    setWizardStep(2)
  }

  const handleSubmitProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setWizardLoading(true)
      const res = await quotesApi.startQuote({
        type: selectedType,
        profileData: {
          fullName: profileData.fullName,
          age: Number(profileData.age),
          zipCode: profileData.zipCode,
          coverageAmount: Number(profileData.coverageAmount),
        },
      })
      setGeneratedQuote(res.quote)
      setWizardStep(3)
    } catch (err) {
      addNotification(`Failed to generate quote: ${(err as Error).message}`)
    } finally {
      setWizardLoading(false)
    }
  }

  const handleSelectPlan = async (plan: QuotePlan) => {
    if (!generatedQuote) return
    try {
      setConvertingPlanId(plan.id)
      await quotesApi.convertToPolicy(generatedQuote.id, plan.id)
      addNotification(`Policy created from ${plan.planName} plan! Check your PolicyCenter.`)
      setWizardOpen(false)
      await fetchQuotes()
    } catch (err) {
      addNotification(`Failed to convert: ${(err as Error).message}`)
    } finally {
      setConvertingPlanId(null)
    }
  }

  // Detail view
  if (selectedQuoteId) {
    return (
      <QuoteDetailView
        quoteId={selectedQuoteId}
        onBack={() => {
          setSelectedQuoteId(null)
          fetchQuotes()
        }}
      />
    )
  }

  // Wizard UI
  if (wizardOpen) {
    return (
      <div>
        <div className="mb-8">
          <button
            onClick={() => setWizardOpen(false)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-text-muted hover:text-text-main mb-4"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            Back to Quotes
          </button>
          <h1 className="font-display text-2xl md:text-3xl font-bold">Quote Wizard</h1>
          <p className="text-text-muted text-sm mt-1">
            Step {wizardStep} of 3
          </p>
        </div>

        {/* Step indicators */}
        <div className="flex items-center gap-2 mb-8">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center">
              <div
                className={cn(
                  'w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold',
                  wizardStep > s && 'bg-green-500 text-white',
                  wizardStep === s && 'bg-purple-600 text-white',
                  wizardStep < s && 'bg-gray-100 text-text-light'
                )}
              >
                {wizardStep > s ? (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : (
                  s
                )}
              </div>
              {s < 3 && (
                <div className={cn('w-12 h-0.5 mx-1', wizardStep > s ? 'bg-green-500' : 'bg-gray-200')} />
              )}
            </div>
          ))}
          <span className="text-xs text-text-muted ml-2">
            {wizardStep === 1 && 'Select Type'}
            {wizardStep === 2 && 'Your Profile'}
            {wizardStep === 3 && 'Compare Plans'}
          </span>
        </div>

        {/* Step 1: Select Type */}
        {wizardStep === 1 && (
          <motion.div
            className="grid grid-cols-2 lg:grid-cols-4 gap-4"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            {insuranceTypes.map((t) => (
              <Card
                key={t.value}
                onClick={() => handleSelectType(t.value)}
                className={cn(
                  'text-center hover:shadow-lg border border-transparent hover:border-purple-200 transition-all duration-300 cursor-pointer group bg-white/60 backdrop-blur-md',
                  selectedType === t.value && 'ring-2 ring-purple-500 border-purple-200 bg-purple-50/80 shadow-md'
                )}
              >
                <div className="flex justify-center mb-4 transform group-hover:scale-110 group-hover:-translate-y-1 transition-all duration-300">{t.icon}</div>
                <p className="text-[13px] font-bold text-gray-800">{t.label}</p>
              </Card>
            ))}
          </motion.div>
        )}

        {/* Step 2: Profile */}
        {wizardStep === 2 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <Card className="max-w-lg">
              <h3 className="font-display font-bold mb-4">
                Tell us about yourself
              </h3>
              <form onSubmit={handleSubmitProfile} className="space-y-4">
                <Input
                  label="Full Name"
                  id="q-name"
                  value={profileData.fullName}
                  onChange={(e) => setProfileData((p) => ({ ...p, fullName: e.target.value }))}
                  required
                />
                <Input
                  label="Age"
                  id="q-age"
                  type="number"
                  min={18}
                  max={100}
                  value={profileData.age}
                  onChange={(e) => setProfileData((p) => ({ ...p, age: e.target.value }))}
                  required
                />
                <Input
                  label="ZIP Code"
                  id="q-zip"
                  value={profileData.zipCode}
                  onChange={(e) => setProfileData((p) => ({ ...p, zipCode: e.target.value }))}
                  maxLength={5}
                  required
                />
                <Input
                  label="Desired Coverage Amount ($)"
                  id="q-coverage"
                  type="number"
                  min={1000}
                  value={profileData.coverageAmount}
                  onChange={(e) => setProfileData((p) => ({ ...p, coverageAmount: e.target.value }))}
                  required
                />
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setWizardStep(1)}
                    className="px-5 py-2.5 rounded-full text-sm font-semibold text-text-muted border border-gray-200 hover:bg-gray-50"
                  >
                    Back
                  </button>
                  <Button type="submit" loading={wizardLoading} className="flex-1 !rounded-xl">
                    Get Quotes
                  </Button>
                </div>
              </form>
            </Card>
          </motion.div>
        )}

        {/* Step 3: Compare Plans */}
        {wizardStep === 3 && generatedQuote?.plans && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {generatedQuote.plans.map((plan) => {
                const colors = planColors[plan.planName] || planColors.Basic
                return (
                  <Card
                    key={plan.id}
                    className={cn('relative border-2', colors.border, plan.recommended && 'ring-2 ring-purple-500')}
                  >
                    {plan.recommended && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                        <Badge variant="info">Recommended</Badge>
                      </div>
                    )}
                    <div className={cn('text-center py-2 -mx-6 -mt-6 mb-4 rounded-t-lg', colors.bg)}>
                      <h3 className={cn('font-display font-bold text-lg', colors.accent)}>
                        {plan.planName}
                      </h3>
                    </div>
                    <div className="text-center mb-4">
                      <p className="text-3xl font-display font-bold font-mono">
                        {formatCurrency(plan.premium / 100)}
                      </p>
                      <p className="text-xs text-text-muted">/{plan.premiumFrequency}</p>
                    </div>
                    <div className="space-y-3 mb-6">
                      <div className="flex justify-between text-sm">
                        <span className="text-text-muted">Deductible</span>
                        <span className="font-mono font-semibold">{formatCurrency(plan.deductible / 100)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-text-muted">Coverage Limit</span>
                        <span className="font-mono font-semibold">{formatCurrency(plan.coverageLimit / 100)}</span>
                      </div>
                    </div>
                    {plan.features && plan.features.length > 0 && (
                      <ul className="space-y-2 mb-6">
                        {plan.features.map((f, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm">
                            <svg
                              width="16"
                              height="16"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="#10b981"
                              strokeWidth="2"
                              strokeLinecap="round"
                              className="mt-0.5 shrink-0"
                            >
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                            {f}
                          </li>
                        ))}
                      </ul>
                    )}
                    <Button
                      onClick={() => handleSelectPlan(plan)}
                      loading={convertingPlanId === plan.id}
                      variant={plan.recommended ? 'secondary' : 'primary'}
                      className="w-full !rounded-xl"
                    >
                      Select Plan
                    </Button>
                  </Card>
                )
              })}
            </div>
            <div className="mt-6">
              <button
                onClick={() => setWizardStep(2)}
                className="text-sm font-semibold text-text-muted hover:text-text-main"
              >
                &larr; Back to profile
              </button>
            </div>
          </motion.div>
        )}
      </div>
    )
  }

  // Main quotes list
  return (
    <div>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-gray-900">Quotes</h1>
          <p className="text-gray-500 text-sm md:text-base mt-1">Compare plans and get personalized insurance quotes.</p>
        </div>
        <button
          onClick={handleStartWizard}
          className="bg-black text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-sm hover:bg-purple-700 transition-colors"
        >
          Start Quote Wizard
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Spinner size="md" className="text-purple-600" />
        </div>
      ) : error ? (
        <div className="text-center py-20">
          <p className="text-red-500 font-medium">{error}</p>
          <button onClick={fetchQuotes} className="mt-4 text-sm font-semibold text-purple-600">
            Retry
          </button>
        </div>
      ) : quotes.length === 0 ? (
        <Card className="text-center py-16">
          <div className="w-16 h-16 rounded-2xl bg-purple-50 flex items-center justify-center mx-auto mb-4">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </div>
          <h3 className="font-display text-xl font-bold mb-2">No Quotes Yet</h3>
          <p className="text-text-muted text-sm max-w-md mx-auto mb-6">
            Our AI-powered quote engine can generate personalized insurance quotes in under 60 seconds.
          </p>
          <button
            onClick={handleStartWizard}
            className="bg-purple-600 text-white px-6 py-3 rounded-full text-sm font-semibold hover:bg-purple-700 transition-colors"
          >
            Start Quote Wizard
          </button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 pb-12">
          {quotes.map((quote, idx) => {
            const tIcon = insuranceTypes.find(t => t.value === quote.type)?.icon || '📄'
            return (
              <motion.div
                key={quote.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <div
                  onClick={() => setSelectedQuoteId(quote.id)}
                  className="group relative bg-white/60 backdrop-blur-md border border-white/60 hover:bg-white/90 hover:border-purple-200 hover:shadow-sm transition-all duration-300 rounded-2xl overflow-hidden flex flex-col h-full cursor-pointer">
                  <div className="absolute inset-0 bg-gradient-to-b from-purple-500/[0.03] to-white/0 group-hover:from-purple-500/[0.08] transition-colors duration-300" />
                  <div className="p-5 relative z-10 flex-1 flex flex-col">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center text-xl border border-gray-100 group-hover:scale-105 transition-transform duration-300">
                          {tIcon}
                        </div>
                        <strong className="text-base font-semibold text-gray-900 capitalize block leading-tight">{quote.type} <br /><span className="text-[11px] font-medium text-gray-500">Insurance</span></strong>
                      </div>
                      <Badge variant={quoteStatusBadge[quote.status] || 'neutral'}>
                        {quote.status.charAt(0).toUpperCase() + quote.status.slice(1)}
                      </Badge>
                    </div>

                    <div className="bg-white/50 rounded-xl p-3 mb-4 border border-white/50 shadow-inner flex-1">
                      {quote.plans && quote.plans.length > 0 ? (
                        <div className="space-y-2">
                          {quote.plans.map((plan) => (
                            <div key={plan.id} className="flex justify-between items-center text-sm">
                              <span className="font-medium text-gray-700">{plan.planName}</span>
                              <span className="font-mono font-medium text-gray-900 bg-white px-2 py-0.5 rounded border border-gray-100">{formatCurrency(plan.premium / 100)}<span className="text-gray-400 font-sans text-[10px] ml-0.5">/{plan.premiumFrequency}</span></span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400 italic">No plans generated</span>
                      )}
                    </div>

                    <div className="flex items-center justify-between border-t border-gray-100/50 pt-3 mt-auto">
                      <p className="text-[10px] sm:text-xs font-medium text-gray-400 text-balance leading-tight">
                        Created {formatDate(quote.createdAt)}
                        {quote.expiresAt && <><br />Expires {formatDate(quote.expiresAt)}</>}
                      </p>
                      <div className="flex items-center gap-2">
                        {quote.status === 'converted' && (
                          <div className="w-6 h-6 rounded-full bg-green-50 flex items-center justify-center text-green-500">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          </div>
                        )}
                        <ChevronRight size={16} className="text-gray-300 group-hover:text-purple-400 group-hover:translate-x-0.5 transition-all" />
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      )}
    </div>
  )
}
