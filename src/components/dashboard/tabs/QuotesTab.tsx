import Card from '@/components/ui/Card.tsx'

export default function QuotesTab() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-2xl md:text-3xl font-bold">Get a Quote</h1>
        <p className="text-text-muted text-sm mt-1">Compare plans and get personalized insurance quotes.</p>
      </div>

      <Card className="text-center py-16">
        <div className="w-16 h-16 rounded-2xl bg-purple-50 flex items-center justify-center mx-auto mb-4">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2">
            <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
          </svg>
        </div>
        <h3 className="font-display text-xl font-bold mb-2">Quote Wizard</h3>
        <p className="text-text-muted text-sm max-w-md mx-auto mb-6">
          Our AI-powered quote engine can generate personalized insurance quotes in under 60 seconds.
        </p>
        <button className="bg-purple-600 text-white px-6 py-3 rounded-full text-sm font-semibold hover:bg-purple-700 transition-colors">
          Start Quote Wizard
        </button>
      </Card>
    </div>
  )
}
