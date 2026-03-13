import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import Card from '@/components/ui/Card.tsx'
import Input from '@/components/ui/Input.tsx'
import { agentApi } from '@/lib/api/agent.api.ts'
import type { User } from '@/types/index.ts'
import CustomerDetailView from './CustomerDetailView.tsx'

const Spinner = () => (
  <div className="flex items-center justify-center py-12">
    <span className="w-8 h-8 border-3 border-purple-500 border-t-transparent rounded-full animate-spin" />
  </div>
)

export default function AgentCustomersTab() {
  const [customers, setCustomers] = useState<User[]>([])
  const [total, setTotal] = useState(0)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null)

  const fetchCustomers = useCallback(async (searchTerm: string) => {
    setLoading(true)
    try {
      const res = await agentApi.getCustomers({ search: searchTerm, limit: 50 })
      setCustomers(res.customers)
      setTotal(res.total)
    } catch (err) {
      console.error('Failed to fetch customers:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchCustomers(search)
  }, [fetchCustomers, search])

  // Debounced search
  const [searchInput, setSearchInput] = useState('')
  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput), 400)
    return () => clearTimeout(timer)
  }, [searchInput])

  if (selectedCustomerId) {
    return (
      <CustomerDetailView
        customerId={selectedCustomerId}
        onBack={() => setSelectedCustomerId(null)}
      />
    )
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-2xl font-display font-bold">Customers</h1>
        <p className="text-text-muted mt-1">Manage your customer portfolio ({total} total)</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        <Input
          placeholder="Search by name, email, or phone..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          className="max-w-md"
        />
      </motion.div>

      {loading ? (
        <Spinner />
      ) : customers.length === 0 ? (
        <Card>
          <p className="text-sm text-text-muted text-center py-8">
            {search ? 'No customers match your search.' : 'No customers found.'}
          </p>
        </Card>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <Card className="p-0 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left px-6 py-3 text-xs font-semibold text-text-light uppercase tracking-wider">Name</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-text-light uppercase tracking-wider">Email</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-text-light uppercase tracking-wider">Phone</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-text-light uppercase tracking-wider">City</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-text-light uppercase tracking-wider">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((customer) => (
                    <tr
                      key={customer.id}
                      onClick={() => setSelectedCustomerId(customer.id)}
                      className="border-b border-gray-50 last:border-0 hover:bg-gray-50 cursor-pointer transition-colors"
                    >
                      <td className="px-6 py-4 font-medium">{customer.name}</td>
                      <td className="px-6 py-4 text-text-muted">{customer.email ?? '-'}</td>
                      <td className="px-6 py-4 text-text-muted">{customer.phone ?? '-'}</td>
                      <td className="px-6 py-4 text-text-muted">
                        {customer.city && customer.state ? `${customer.city}, ${customer.state}` : '-'}
                      </td>
                      <td className="px-6 py-4 text-text-muted">
                        {customer.createdAt ? new Date(customer.createdAt).toLocaleDateString() : '-'}
                      </td>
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
