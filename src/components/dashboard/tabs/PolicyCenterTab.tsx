import Card from '@/components/ui/Card.tsx'
import Badge from '@/components/ui/Badge.tsx'
import { mockPolicies } from '@/constants/index.ts'
import { formatCurrency, formatDate } from '@/lib/format.ts'

export default function PolicyCenterTab() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-2xl md:text-3xl font-bold">PolicyCenter</h1>
        <p className="text-text-muted text-sm mt-1">Manage your active policies and coverage.</p>
      </div>

      <Card className="overflow-hidden !p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left text-xs font-semibold text-text-muted uppercase tracking-wider px-6 py-4">Policy Type</th>
                <th className="text-left text-xs font-semibold text-text-muted uppercase tracking-wider px-6 py-4">Policy Number</th>
                <th className="text-left text-xs font-semibold text-text-muted uppercase tracking-wider px-6 py-4">Status</th>
                <th className="text-left text-xs font-semibold text-text-muted uppercase tracking-wider px-6 py-4">Premium</th>
                <th className="text-left text-xs font-semibold text-text-muted uppercase tracking-wider px-6 py-4">Valid Until</th>
                <th className="px-6 py-4"></th>
              </tr>
            </thead>
            <tbody>
              {mockPolicies.slice(0, 2).map((policy) => (
                <tr key={policy.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-purple-50 flex items-center justify-center text-sm">
                        {policy.icon}
                      </div>
                      <strong className="text-sm">{policy.displayName}</strong>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-text-muted">{policy.policyNumber}</td>
                  <td className="px-6 py-4">
                    <Badge variant="success">Active</Badge>
                  </td>
                  <td className="px-6 py-4 text-sm font-mono">{formatCurrency(policy.premium)}/yr</td>
                  <td className="px-6 py-4 text-sm text-text-muted">{formatDate(policy.validUntil)}</td>
                  <td className="px-6 py-4">
                    <button className="text-sm font-semibold text-purple-600 hover:text-purple-700">View</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
