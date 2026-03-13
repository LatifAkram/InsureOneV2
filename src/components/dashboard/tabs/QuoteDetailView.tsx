import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Card from '@/components/ui/Card.tsx'
import Badge from '@/components/ui/Badge.tsx'
import Button from '@/components/ui/Button.tsx'
import Spinner from '@/components/ui/Spinner.tsx'
import { quotesApi } from '@/lib/api/quotes.api.ts'
import { apiDownload } from '@/lib/api-client.ts'
import { formatCurrency, formatDate } from '@/lib/format.ts'
import { useNotificationStore } from '@/stores/notification.store.ts'
import { cn } from '@/lib/cn.ts'
import type { Quote, QuotePlan } from '@/types/index.ts'
import {
  ArrowLeft, Download, FileText, Shield, Check, Star,
  Car, Home, HeartPulse, Heart, Plane, Bike, Briefcase,
  Calendar, MapPin, User, DollarSign, Loader2,
} from 'lucide-react'

interface QuoteDetailViewProps {
  quoteId: string
  onBack: () => void
}

const statusBadge: Record<string, 'success' | 'warning' | 'info' | 'neutral' | 'error'> = {
  draft: 'neutral',
  pending: 'warning',
  ready: 'info',
  converted: 'success',
  expired: 'error',
}

const typeConfig: Record<string, { label: string; icon: typeof Car; color: string }> = {
  auto: { label: 'Auto Insurance', icon: Car, color: 'text-blue-500' },
  home: { label: 'Home Insurance', icon: Home, color: 'text-orange-500' },
  health: { label: 'Health Insurance', icon: HeartPulse, color: 'text-pink-500' },
  life: { label: 'Life Insurance', icon: Heart, color: 'text-emerald-500' },
  travel: { label: 'Travel Insurance', icon: Plane, color: 'text-sky-500' },
  bike: { label: 'Bike Insurance', icon: Bike, color: 'text-indigo-500' },
  workers_comp: { label: 'Workers Compensation', icon: Briefcase, color: 'text-amber-500' },
}

const planStyles: Record<string, { border: string; bg: string; accent: string; headerBg: string }> = {
  Basic: { border: 'border-gray-200', bg: 'bg-gray-50', accent: 'text-gray-700', headerBg: 'bg-gradient-to-r from-gray-100 to-gray-50' },
  Standard: { border: 'border-blue-200', bg: 'bg-blue-50', accent: 'text-blue-700', headerBg: 'bg-gradient-to-r from-blue-100 to-blue-50' },
  Premium: { border: 'border-purple-200', bg: 'bg-purple-50', accent: 'text-purple-700', headerBg: 'bg-gradient-to-r from-purple-100 to-purple-50' },
}

export default function QuoteDetailView({ quoteId, onBack }: QuoteDetailViewProps) {
  const addNotification = useNotificationStore((s) => s.addNotification)

  const [quote, setQuote] = useState<Quote | null>(null)
  const [plans, setPlans] = useState<QuotePlan[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [convertingPlanId, setConvertingPlanId] = useState<string | null>(null)
  const [downloadingPdf, setDownloadingPdf] = useState(false)

  useEffect(() => {
    async function fetch() {
      try {
        setLoading(true)
        setError(null)
        const res = await quotesApi.getDetail(quoteId)
        setQuote(res.quote)
        setPlans(res.plans)
      } catch (err) {
        setError((err as Error).message || 'Failed to load quote')
      } finally {
        setLoading(false)
      }
    }
    fetch()
  }, [quoteId])

  const handleConvert = async (plan: QuotePlan) => {
    if (!quote) return
    try {
      setConvertingPlanId(plan.id)
      await quotesApi.convertToPolicy(quote.id, plan.id)
      addNotification(`Policy created from ${plan.planName} plan! Check your PolicyCenter.`, 'success')
      // Refetch to update status
      const res = await quotesApi.getDetail(quoteId)
      setQuote(res.quote)
      setPlans(res.plans)
    } catch (err) {
      addNotification(`Failed to convert: ${(err as Error).message}`, 'error')
    } finally {
      setConvertingPlanId(null)
    }
  }

  const handleDownloadPdf = async () => {
    if (downloadingPdf) return
    setDownloadingPdf(true)
    try {
      const blob = await apiDownload(`/quotes/${quoteId}/pdf`)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `quote-comparison-${quoteId.slice(0, 8)}.pdf`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch {
      addNotification('Failed to download PDF', 'error')
    } finally {
      setDownloadingPdf(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner size="md" className="text-purple-600" />
      </div>
    )
  }

  if (error || !quote) {
    return (
      <div className="text-center py-20">
        <p className="text-red-500 font-medium">{error || 'Quote not found'}</p>
        <button onClick={onBack} className="mt-4 text-sm font-semibold text-purple-600">
          Back to Quotes
        </button>
      </div>
    )
  }

  const tConfig = typeConfig[quote.type] || typeConfig.auto
  const TypeIcon = tConfig.icon
  const profile = (typeof quote.profileData === 'string' ? JSON.parse(quote.profileData) : quote.profileData) as Record<string, unknown> | undefined
  const isConvertible = quote.status === 'ready'

  return (
    <div>
      {/* Back button */}
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-semibold text-text-muted hover:text-text-main mb-6 group"
      >
        <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
        Back to Quotes
      </button>

      {/* Header Card */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="mb-6 overflow-hidden !p-0">
          <div className="bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-700 px-8 py-6 text-white">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-lg">
                  <TypeIcon size={28} className="text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <h1 className="text-2xl font-bold">{tConfig.label} Quote</h1>
                    <Badge variant={statusBadge[quote.status] || 'neutral'}>
                      {quote.status.charAt(0).toUpperCase() + quote.status.slice(1)}
                    </Badge>
                  </div>
                  <p className="text-white/70 text-sm font-medium">
                    Quote ID: {quote.id.slice(0, 12)}...
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Button
                  onClick={handleDownloadPdf}
                  disabled={downloadingPdf}
                  className="!bg-white/20 hover:!bg-white/30 !text-white border border-white/30 !rounded-xl backdrop-blur-sm"
                >
                  {downloadingPdf ? <Loader2 size={16} className="animate-spin mr-2" /> : <Download size={16} className="mr-2" />}
                  Download PDF
                </Button>
              </div>
            </div>
          </div>

          {/* Info grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-gray-100 border-b border-gray-100">
            <div className="px-6 py-4">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Created</p>
              <div className="flex items-center gap-2">
                <Calendar size={14} className="text-gray-400" />
                <p className="text-sm font-semibold text-gray-900">{formatDate(quote.createdAt)}</p>
              </div>
            </div>
            <div className="px-6 py-4">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Expires</p>
              <div className="flex items-center gap-2">
                <Calendar size={14} className="text-gray-400" />
                <p className="text-sm font-semibold text-gray-900">{quote.expiresAt ? formatDate(quote.expiresAt) : '—'}</p>
              </div>
            </div>
            <div className="px-6 py-4">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Insurance Type</p>
              <div className="flex items-center gap-2">
                <Shield size={14} className={tConfig.color} />
                <p className="text-sm font-semibold text-gray-900 capitalize">{quote.type}</p>
              </div>
            </div>
            <div className="px-6 py-4">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Plans Available</p>
              <div className="flex items-center gap-2">
                <FileText size={14} className="text-gray-400" />
                <p className="text-sm font-semibold text-gray-900">{plans.length} Plans</p>
              </div>
            </div>
          </div>

          {/* Profile data */}
          {profile && (
            <div className="px-8 py-5 bg-gray-50/50">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-3">Applicant Profile</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {profile.fullName && (
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-purple-50 flex items-center justify-center">
                      <User size={14} className="text-purple-500" />
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-400 font-medium">Full Name</p>
                      <p className="text-sm font-semibold text-gray-900">{String(profile.fullName)}</p>
                    </div>
                  </div>
                )}
                {profile.age && (
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
                      <Calendar size={14} className="text-blue-500" />
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-400 font-medium">Age</p>
                      <p className="text-sm font-semibold text-gray-900">{String(profile.age)} years</p>
                    </div>
                  </div>
                )}
                {profile.zipCode && (
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center">
                      <MapPin size={14} className="text-emerald-500" />
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-400 font-medium">ZIP Code</p>
                      <p className="text-sm font-semibold text-gray-900">{String(profile.zipCode)}</p>
                    </div>
                  </div>
                )}
                {profile.coverageAmount && (
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">
                      <DollarSign size={14} className="text-amber-500" />
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-400 font-medium">Desired Coverage</p>
                      <p className="text-sm font-semibold text-gray-900">{formatCurrency(Number(profile.coverageAmount))}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </Card>
      </motion.div>

      {/* Plan Comparison */}
      {plans.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <h2 className="text-lg font-bold text-gray-900 mb-4">Plan Comparison</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
            {plans.map((plan, idx) => {
              const style = planStyles[plan.planName] || planStyles.Basic
              return (
                <motion.div
                  key={plan.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + idx * 0.05 }}
                >
                  <Card className={cn('relative border-2 overflow-hidden !p-0 h-full flex flex-col', style.border, plan.recommended && 'ring-2 ring-purple-500 shadow-lg shadow-purple-500/10')}>
                    {plan.recommended && (
                      <div className="absolute top-3 right-3 z-10">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-purple-600 text-white text-[10px] font-bold uppercase tracking-wider rounded-full shadow-sm">
                          <Star size={10} fill="currentColor" /> Recommended
                        </span>
                      </div>
                    )}

                    {/* Plan Header */}
                    <div className={cn('px-6 py-5', style.headerBg)}>
                      <h3 className={cn('text-xl font-bold', style.accent)}>{plan.planName}</h3>
                      <div className="mt-2">
                        <span className="text-3xl font-bold font-mono text-gray-900">{formatCurrency(plan.premium / 100)}</span>
                        <span className="text-sm text-gray-500 ml-1">/{plan.premiumFrequency}</span>
                      </div>
                    </div>

                    {/* Key Metrics */}
                    <div className="px-6 py-4 border-b border-gray-100 space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-500">Deductible</span>
                        <span className="text-sm font-bold font-mono text-gray-900">{formatCurrency(plan.deductible / 100)}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-500">Coverage Limit</span>
                        <span className="text-sm font-bold font-mono text-gray-900">{formatCurrency(plan.coverageLimit / 100)}</span>
                      </div>
                    </div>

                    {/* Features */}
                    <div className="px-6 py-4 flex-1">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-3">What's Included</p>
                      <ul className="space-y-2.5">
                        {(plan.features || []).map((feature, fi) => (
                          <li key={fi} className="flex items-start gap-2.5">
                            <div className="w-5 h-5 rounded-full bg-emerald-50 flex items-center justify-center shrink-0 mt-0.5">
                              <Check size={12} className="text-emerald-500" strokeWidth={3} />
                            </div>
                            <span className="text-sm text-gray-700 leading-snug">{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Action */}
                    <div className="px-6 py-4 mt-auto border-t border-gray-100">
                      {isConvertible ? (
                        <Button
                          onClick={() => handleConvert(plan)}
                          loading={convertingPlanId === plan.id}
                          variant={plan.recommended ? 'secondary' : 'primary'}
                          className="w-full !rounded-xl"
                        >
                          Select {plan.planName} Plan
                        </Button>
                      ) : (
                        <div className="text-center text-sm text-gray-400 font-medium py-2">
                          {quote.status === 'converted' ? 'Quote converted to policy' : 'Quote expired'}
                        </div>
                      )}
                    </div>
                  </Card>
                </motion.div>
              )
            })}
          </div>
        </motion.div>
      )}

      {/* Comparison Table */}
      {plans.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
          <Card className="mb-8">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-gray-900">Side-by-Side Comparison</h2>
              <button
                onClick={handleDownloadPdf}
                disabled={downloadingPdf}
                className="inline-flex items-center gap-2 text-sm font-medium text-purple-600 hover:text-purple-700 transition-colors"
              >
                {downloadingPdf ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
                Export PDF
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b-2 border-gray-100">
                    <th className="text-left py-3 px-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider w-40">Feature</th>
                    {plans.map((plan) => (
                      <th key={plan.id} className={cn('text-center py-3 px-4 font-bold', planStyles[plan.planName]?.accent || 'text-gray-700')}>
                        {plan.planName}
                        {plan.recommended && <Star size={12} className="inline ml-1 text-purple-500" fill="currentColor" />}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                    <td className="py-3 px-4 text-gray-600 font-medium">Annual Premium</td>
                    {plans.map((plan) => (
                      <td key={plan.id} className="text-center py-3 px-4 font-mono font-bold text-gray-900">
                        {formatCurrency(plan.premium / 100)}
                      </td>
                    ))}
                  </tr>
                  <tr className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                    <td className="py-3 px-4 text-gray-600 font-medium">Monthly Cost</td>
                    {plans.map((plan) => (
                      <td key={plan.id} className="text-center py-3 px-4 font-mono text-gray-700">
                        {formatCurrency(plan.premium / 100 / 12)}/mo
                      </td>
                    ))}
                  </tr>
                  <tr className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                    <td className="py-3 px-4 text-gray-600 font-medium">Deductible</td>
                    {plans.map((plan) => (
                      <td key={plan.id} className="text-center py-3 px-4 font-mono text-gray-700">
                        {formatCurrency(plan.deductible / 100)}
                      </td>
                    ))}
                  </tr>
                  <tr className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                    <td className="py-3 px-4 text-gray-600 font-medium">Coverage Limit</td>
                    {plans.map((plan) => (
                      <td key={plan.id} className="text-center py-3 px-4 font-mono text-gray-700">
                        {formatCurrency(plan.coverageLimit / 100)}
                      </td>
                    ))}
                  </tr>
                  {/* Feature rows - find max features across plans */}
                  {Array.from({ length: Math.max(...plans.map((p) => (p.features || []).length)) }).map((_, fi) => (
                    <tr key={fi} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                      <td className="py-3 px-4 text-gray-600 font-medium">{fi === 0 ? 'Features' : ''}</td>
                      {plans.map((plan) => {
                        const feature = (plan.features || [])[fi]
                        return (
                          <td key={plan.id} className="text-center py-3 px-4">
                            {feature ? (
                              <span className="inline-flex items-center gap-1 text-sm text-gray-700">
                                <Check size={14} className="text-emerald-500" strokeWidth={2.5} />
                                {feature}
                              </span>
                            ) : (
                              <span className="text-gray-300">—</span>
                            )}
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </motion.div>
      )}
    </div>
  )
}
