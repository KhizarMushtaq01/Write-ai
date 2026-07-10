import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { CreditCard, Shield, Zap, Check, Loader2, AlertTriangle } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../api/axios'
import { useAuthStore } from '../../store/authStore'

const PLANS = [
  { id: 'pro', name: 'Pro', monthly: 19, annual: 15, credits: 200, color: 'border-indigo-500/50' },
  { id: 'business', name: 'Business', monthly: 49, annual: 39, credits: 1000, color: 'border-emerald-500/50' },
]

export default function BillingPage() {
  const { user, updateUser } = useAuthStore()
  const [billing, setBilling] = useState('monthly')
  const [showPayModal, setShowPayModal] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState(null)
  const [loadingAction, setLoadingAction] = useState('')
  const [showCancelModal, setShowCancelModal] = useState(false)
  const queryClient = useQueryClient()

  const { data: sub } = useQuery({
    queryKey: ['subscription'],
    queryFn: async () => { const r = await api.get('/payments/subscription'); return r.data.data }
  })

  const handleStripe = async () => {
    setLoadingAction('stripe')
    try {
      const res = await api.post('/payments/stripe/create-session', { plan: selectedPlan.id, billingCycle: billing })
      window.location.href = res.data.data.url
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); setLoadingAction('') }
  }

  const handlePayPal = async () => {
    setLoadingAction('paypal')
    try {
      const res = await api.post('/payments/paypal/create-order', { plan: selectedPlan.id, billingCycle: billing })
      window.location.href = res.data.data.approveUrl
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); setLoadingAction('') }
  }

  const handleCancel = async () => {
    setLoadingAction('cancel')
    try {
      await api.post('/payments/cancel')
      updateUser({ plan: 'free', credits: 10 })
      queryClient.invalidateQueries(['subscription'])
      toast.success('Subscription cancelled. You\'ve been moved to the free plan.')
      setShowCancelModal(false)
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to cancel') }
    finally { setLoadingAction('') }
  }

  const creditsMax = user?.plan === 'free' ? 10 : user?.plan === 'pro' ? 200 : 1000
  const creditsUsed = creditsMax - (user?.credits || 0)
  const usagePercent = Math.round((creditsUsed / creditsMax) * 100)

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="font-sora text-2xl font-bold text-white mb-1 flex items-center gap-2"><CreditCard className="w-6 h-6 text-indigo-400" /> Billing & Subscription</h1>
        <p className="text-primary-400 text-sm">Manage your plan and payment information</p>
      </div>

      {/* Current Plan */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <p className="text-primary-400 text-sm mb-1">Current Plan</p>
            <div className="flex items-center gap-3">
              <h2 className="font-sora text-3xl font-bold gradient-text capitalize">{user?.plan}</h2>
              <span className={`text-xs px-3 py-1 rounded-full font-semibold ${sub?.status === 'active' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-primary-700 text-primary-400'}`}>
                {sub?.status || 'active'}
              </span>
            </div>
            {sub?.endDate && <p className="text-primary-500 text-xs mt-1">Renews {new Date(sub.endDate).toLocaleDateString()}</p>}
          </div>
          {user?.plan !== 'free' && (
            <button onClick={() => setShowCancelModal(true)} className="text-red-400 hover:text-red-300 text-sm border border-red-500/20 hover:border-red-500/40 px-4 py-2 rounded-lg transition-all">
              Cancel Subscription
            </button>
          )}
        </div>

        {/* Usage bar */}
        <div className="mt-6">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-primary-400">Credits Used</span>
            <span className="text-white font-semibold">{creditsUsed} / {creditsMax}</span>
          </div>
          <div className="h-3 bg-primary-700 rounded-full overflow-hidden">
            <div className={`h-full rounded-full transition-all ${usagePercent > 80 ? 'bg-red-500' : usagePercent > 60 ? 'bg-amber-500' : 'bg-indigo-500'}`}
              style={{ width: `${usagePercent}%` }} />
          </div>
          <p className="text-primary-500 text-xs mt-1">{user?.credits} credits remaining this month</p>
        </div>
      </motion.div>

      {/* Upgrade Plans */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-sora font-bold text-white">Upgrade Plan</h3>
          <div className="flex items-center bg-primary-800 rounded-xl p-1">
            {['monthly', 'annual'].map(b => (
              <button key={b} onClick={() => setBilling(b)}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${billing === b ? 'bg-indigo-500 text-white' : 'text-primary-400'}`}>
                {b}
              </button>
            ))}
          </div>
        </div>
        {billing === 'annual' && <p className="text-emerald-400 text-xs mb-4 font-semibold">🎉 Save 20% with annual billing</p>}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PLANS.filter(p => p.id !== user?.plan).map(plan => (
            <motion.div key={plan.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`card border-2 ${plan.color}`}>
              <h3 className="font-sora font-bold text-xl mb-1">{plan.name}</h3>
              <p className="text-3xl font-extrabold gradient-text mb-1">${billing === 'annual' ? plan.annual : plan.monthly}<span className="text-base text-primary-400 font-normal">/mo</span></p>
              <p className="text-indigo-400 text-sm font-semibold mb-4">{plan.credits} credits/month</p>
              <button onClick={() => { setSelectedPlan(plan); setShowPayModal(true) }} className="btn-primary w-full py-2.5 text-sm flex items-center justify-center gap-2">
                <Zap className="w-4 h-4" /> Upgrade to {plan.name}
              </button>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Payment History */}
      {sub?.paymentHistory?.length > 0 && (
        <div>
          <h3 className="font-sora font-bold text-white mb-4">Payment History</h3>
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-primary-700 text-left">
                <th className="pb-3 text-primary-400 font-medium">Date</th>
                <th className="pb-3 text-primary-400 font-medium">Description</th>
                <th className="pb-3 text-primary-400 font-medium">Method</th>
                <th className="pb-3 text-primary-400 font-medium text-right">Amount</th>
              </tr></thead>
              <tbody className="divide-y divide-primary-800">
                {sub.paymentHistory.map((p, i) => (
                  <tr key={i}>
                    <td className="py-3 text-primary-300">{new Date(p.date).toLocaleDateString()}</td>
                    <td className="py-3 text-primary-300 capitalize">{p.description || `${user?.plan} plan`}</td>
                    <td className="py-3"><span className="capitalize text-xs bg-primary-700 px-2 py-1 rounded">{p.method}</span></td>
                    <td className="py-3 text-white font-semibold text-right">${p.amount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Security note */}
      <div className="flex items-center gap-3 text-primary-500 text-sm">
        <Shield className="w-5 h-5 text-emerald-400 flex-shrink-0" />
        Payments are processed securely by Stripe and PayPal. We never store card details.
      </div>

      {/* Payment Modal */}
      {showPayModal && selectedPlan && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center px-4" onClick={() => setShowPayModal(false)}>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-primary-800 border border-primary-700 rounded-2xl p-8 max-w-md w-full" onClick={e => e.stopPropagation()}>
            <h2 className="font-sora text-2xl font-bold text-white mb-2">Upgrade to {selectedPlan.name}</h2>
            <p className="text-primary-400 mb-6 text-sm">${billing === 'annual' ? selectedPlan.annual : selectedPlan.monthly}/month · billed {billing}</p>
            <div className="space-y-3">
              <button onClick={handleStripe} disabled={!!loadingAction} className="w-full flex items-center justify-between bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-4 rounded-xl font-semibold transition-all disabled:opacity-60">
                <div className="flex items-center gap-3"><CreditCard className="w-5 h-5" />{loadingAction === 'stripe' ? 'Redirecting...' : 'Pay with Card'}</div>
                <span className="text-xs text-indigo-200">Visa · MC · Amex</span>
              </button>
              <button onClick={handlePayPal} disabled={!!loadingAction} className="w-full flex items-center justify-between bg-[#0070BA] hover:bg-[#005EA6] text-white px-5 py-4 rounded-xl font-semibold transition-all disabled:opacity-60">
                <div className="flex items-center gap-3">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M7.076 21.337H2.47a.641.641 0 0 1-.633-.74L4.944 2.79a.641.641 0 0 1 .633-.545h7.836c2.659 0 4.614.835 5.534 2.35.864 1.424.916 3.037.151 4.845C17.6 13.107 14.84 14.5 11.317 14.5H8.95a.641.641 0 0 0-.634.545l-.83 5.54a.641.641 0 0 1-.41.752z"/></svg>
                  {loadingAction === 'paypal' ? 'Redirecting...' : 'Pay with PayPal'}
                </div>
                <span className="text-xs text-blue-200">Secure checkout</span>
              </button>
            </div>
            <div className="flex items-center gap-2 mt-4 text-primary-500 text-xs"><Shield className="w-4 h-4 text-emerald-400" /> 7-day money-back guarantee</div>
            <button onClick={() => setShowPayModal(false)} className="mt-4 w-full text-primary-500 hover:text-primary-300 text-sm text-center py-2 transition-colors">Cancel</button>
          </motion.div>
        </div>
      )}

      {/* Cancel Confirm Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center px-4" onClick={() => setShowCancelModal(false)}>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-primary-800 border border-red-500/20 rounded-2xl p-8 max-w-md w-full" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-4"><AlertTriangle className="w-8 h-8 text-red-400" /><h2 className="font-sora text-xl font-bold text-white">Cancel Subscription?</h2></div>
            <p className="text-primary-400 mb-6 text-sm">You'll be moved to the free plan (10 credits/month) immediately. You'll lose access to Pro/Business features.</p>
            <div className="flex gap-3">
              <button onClick={() => setShowCancelModal(false)} className="btn-secondary flex-1">Keep Plan</button>
              <button onClick={handleCancel} disabled={loadingAction === 'cancel'} className="flex-1 bg-red-500/20 border border-red-500/30 text-red-400 hover:bg-red-500/30 px-4 py-2.5 rounded-xl font-semibold transition-all flex items-center justify-center gap-2">
                {loadingAction === 'cancel' ? <Loader2 className="w-4 h-4 animate-spin" /> : null} Confirm Cancel
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}
