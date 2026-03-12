import { useState } from 'react'
import Card from '@/components/ui/Card.tsx'
import { mockClaims } from '@/constants/index.ts'
import FNOLModal from '@/components/shared/FNOLModal.tsx'
import { cn } from '@/lib/cn.ts'

export default function ClaimCenterTab() {
  const [fnolOpen, setFnolOpen] = useState(false)
  const claim = mockClaims[0]

  return (
    <div>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold">ClaimCenter</h1>
          <p className="text-text-muted text-sm mt-1">Track existing claims or file a new one.</p>
        </div>
        <button
          onClick={() => setFnolOpen(true)}
          className="inline-flex items-center gap-2 bg-red-500 text-white px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-red-600 transition-colors"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          File New Claim
        </button>
      </div>

      <Card className="mb-6">
        <h3 className="font-display font-bold mb-6">Active Claim Status</h3>
        <div className="flex items-center justify-between overflow-x-auto pb-2">
          {claim.steps.map((step, i) => (
            <div key={step.label} className="flex items-center">
              <div className="flex flex-col items-center min-w-[80px]">
                <div
                  className={cn(
                    'w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all',
                    step.status === 'completed' && 'bg-green-500 text-white',
                    step.status === 'active' && 'bg-blue-500 text-white shadow-lg shadow-blue-500/30 animate-pulse',
                    step.status === 'pending' && 'bg-gray-100 text-text-light'
                  )}
                >
                  {step.status === 'completed' ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  ) : (
                    i + 1
                  )}
                </div>
                <span className={cn(
                  'text-xs font-medium mt-2',
                  step.status === 'pending' ? 'text-text-light' : 'text-text-main'
                )}>
                  {step.label}
                </span>
              </div>
              {i < claim.steps.length - 1 && (
                <div className={cn(
                  'flex-1 h-0.5 mx-2 min-w-[30px]',
                  step.status === 'completed' ? 'bg-green-500' : 'bg-gray-200'
                )} />
              )}
            </div>
          ))}
        </div>

        <div className="mt-6 bg-gray-50 rounded-xl p-5">
          <strong className="text-sm">{claim.claimNumber} ({claim.type})</strong>
          <p className="text-sm text-text-muted mt-2">
            Currently under review by our claims adjuster. Expected resolution in {claim.estimatedResolution}.
          </p>
        </div>
      </Card>

      <FNOLModal isOpen={fnolOpen} onClose={() => setFnolOpen(false)} />
    </div>
  )
}
