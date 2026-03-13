import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Card from '@/components/ui/Card.tsx'
import Badge from '@/components/ui/Badge.tsx'
import Spinner from '@/components/ui/Spinner.tsx'
import FNOLModal from '@/components/shared/FNOLModal.tsx'
import ClaimDetailView from './ClaimDetailView.tsx'
import { claimsApi } from '@/lib/api/claims.api.ts'
import { formatCurrency, formatDate } from '@/lib/format.ts'
import { cn } from '@/lib/cn.ts'
import { FileText, ChevronRight, Activity } from 'lucide-react'
import type { Claim, ClaimStatus } from '@/types/index.ts'

const statusBadge: Record<ClaimStatus, 'success' | 'warning' | 'info' | 'error' | 'neutral'> = {
  reported: 'info',
  review: 'warning',
  estimation: 'warning',
  approved: 'success',
  denied: 'error',
  paid: 'success',
  closed: 'neutral',
}

const filterTabs = [
  { key: '', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'closed', label: 'Closed' },
]

export default function ClaimCenterTab() {
  const [claims, setClaims] = useState<Claim[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [fnolOpen, setFnolOpen] = useState(false)
  const [selectedClaimId, setSelectedClaimId] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState('')

  const fetchClaims = async () => {
    try {
      setLoading(true)
      setError(null)
      const filters: { status?: string } = {}
      if (statusFilter) filters.status = statusFilter
      const res = await claimsApi.list(filters)
      setClaims(res.claims)
    } catch (err) {
      setError((err as Error).message || 'Failed to load claims')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchClaims()
  }, [statusFilter])

  if (selectedClaimId) {
    return (
      <ClaimDetailView
        claimId={selectedClaimId}
        onBack={() => {
          setSelectedClaimId(null)
          fetchClaims()
        }}
      />
    )
  }

  return (
    <div>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-gray-900">Claims</h1>
          <p className="text-gray-500 text-sm md:text-base mt-1">Track existing claims or file a new one.</p>
        </div>
        <button
          onClick={() => setFnolOpen(true)}
          className="inline-flex items-center gap-2 bg-black text-white px-5 py-2.5 rounded-lg text-sm font-semibold shadow-sm hover:bg-red-600 transition-colors"
        >
          <Activity size={16} />
          File New Claim
        </button>
      </div>

      <div className="flex flex-wrap gap-1 p-1 bg-white/50 rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/60 mb-8 inline-flex">
        {filterTabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setStatusFilter(tab.key)}
            className={cn(
              'px-4 py-2 rounded-md text-xs font-semibold transition-all duration-300',
              statusFilter === tab.key
                ? 'bg-white text-purple-700 shadow-sm border border-white/80'
                : 'text-gray-500 hover:bg-white/40 hover:text-gray-900'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Spinner size="md" className="text-purple-600" />
        </div>
      ) : error ? (
        <div className="text-center py-20">
          <p className="text-red-500 font-medium">{error}</p>
          <button onClick={fetchClaims} className="mt-4 text-sm font-semibold text-purple-600">
            Retry
          </button>
        </div>
      ) : claims.length === 0 ? (
        <Card className="text-center py-12">
          <p className="text-text-muted">No claims found.</p>
        </Card>
      ) : (
        <div className="space-y-4 pb-12">
          {claims.map((claim, idx) => (
            <motion.div
              key={claim.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <div
                className="group cursor-pointer bg-white/60 backdrop-blur-md border border-white/60 hover:bg-white/90 hover:border-red-200 hover:shadow-sm transition-all duration-300 rounded-2xl p-5 relative overflow-hidden"
                onClick={() => setSelectedClaimId(claim.id)}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-red-500/0 via-red-500/[0.02] to-orange-500/0 group-hover:via-red-500/[0.04] transition-colors duration-300" />
                <div className="relative z-10 flex flex-col md:flex-row justify-between gap-3 mb-4">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center text-red-600 border border-red-100 transition-transform group-hover:scale-105 duration-300 shrink-0">
                      <FileText size={16} className="stroke-[2]" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h3 className="font-semibold text-sm text-gray-900 group-hover:text-red-600 transition-colors">
                          {claim.claimNumber}
                        </h3>
                        <Badge variant={statusBadge[claim.status] || 'neutral'}>
                          {claim.status.charAt(0).toUpperCase() + claim.status.slice(1)}
                        </Badge>
                      </div>
                      <p className="text-[11px] font-medium text-gray-500 flex flex-wrap items-center gap-1.5">
                        <span className="capitalize">{claim.type}</span>
                        <span className="text-gray-300">&bull;</span>
                        <span>Filed {formatDate(claim.filedDate)}</span>
                        {claim.amountClaimed > 0 && (
                          <>
                            <span className="text-gray-300">&bull;</span>
                            <span className="text-gray-900 font-mono font-medium">{formatCurrency(claim.amountClaimed / 100)} clmd</span>
                          </>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center self-start md:self-center gap-2">
                    <span className="text-[11px] font-semibold text-red-600 opacity-0 group-hover:opacity-100 transform translate-x-1 group-hover:translate-x-0 transition-all duration-300">View Details</span>
                    <div className="w-6 h-6 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-red-50 group-hover:text-red-500 transition-colors duration-300">
                      <ChevronRight size={14} strokeWidth={2.5} />
                    </div>
                  </div>
                </div>

                {claim.steps && claim.steps.length > 0 && (
                  <div className="relative z-10 flex items-center justify-between overflow-x-auto pb-2 pt-2 border-t border-gray-100/50">
                    {claim.steps.map((step, i) => (
                      <div key={step.id || i} className="flex items-center flex-1 last:flex-none">
                        <div className="flex flex-col items-center min-w-[70px]">
                          <div
                            className={cn(
                              'w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold transition-all duration-300',
                              step.status === 'completed' && 'bg-green-500 text-white shadow-sm',
                              step.status === 'active' && 'bg-blue-500 text-white ring-2 ring-blue-500/20 shadow-sm',
                              step.status === 'pending' && 'bg-gray-100 text-gray-400'
                            )}
                          >
                            {step.status === 'completed' ? (
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                                <polyline points="20 6 9 17 4 12" />
                              </svg>
                            ) : (
                              i + 1
                            )}
                          </div>
                          <span
                            className={cn(
                              'text-[10px] font-bold mt-1.5 text-center tracking-wide uppercase',
                              step.status === 'pending' ? 'text-gray-400' : 'text-gray-700'
                            )}
                          >
                            {step.label}
                          </span>
                        </div>
                        {i < claim.steps.length - 1 && (
                          <div
                            className={cn(
                              'flex-1 h-1 mx-2 rounded-full min-w-[30px]',
                              step.status === 'completed' ? 'bg-green-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]' : 'bg-gray-100'
                            )}
                          />
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <FNOLModal
        isOpen={fnolOpen}
        onClose={() => {
          setFnolOpen(false)
          fetchClaims()
        }}
      />
    </div>
  )
}
