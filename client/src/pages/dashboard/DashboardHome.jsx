import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Sparkles, FileText, Zap, Flame, ArrowRight, Clock, TrendingUp } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import api from '../../api/axios'

const QUICK_ACTIONS = [
  { label: 'Write a Blog Post', type: 'blog', emoji: '📝', href: '/dashboard/generate?type=blog' },
  { label: 'Email Campaign', type: 'email', emoji: '📧', href: '/dashboard/generate?type=email' },
  { label: 'Ad Copy', type: 'ad', emoji: '📢', href: '/dashboard/generate?type=ad' },
  { label: 'Social Post', type: 'social', emoji: '📱', href: '/dashboard/generate?type=social' },
]

export default function DashboardHome() {
  const { user } = useAuthStore()

  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const res = await api.get('/users/dashboard-stats')
      return res.data.data
    }
  })

  const fadeUp = { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.4 } }

  return (
    <div className="space-y-8 max-w-6xl">
      {/* Welcome Header */}
      <motion.div {...fadeUp}>
        <h1 className="font-sora text-3xl font-bold text-white mb-1">
          Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-primary-400">Here's what's happening with your content today.</p>
      </motion.div>

      {/* Stats Cards */}
      <motion.div {...fadeUp} transition={{ delay: 0.1 }} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Words Generated', value: isLoading ? '...' : (stats?.wordsGenerated || 0).toLocaleString(), icon: TrendingUp, color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
          { label: 'Documents Created', value: isLoading ? '...' : stats?.documentsCreated || 0, icon: FileText, color: 'text-violet-400', bg: 'bg-violet-500/10' },
          { label: 'Credits Remaining', value: isLoading ? '...' : stats?.credits || 0, icon: Zap, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
          { label: 'Day Streak', value: isLoading ? '...' : `${stats?.streak || 0}🔥`, icon: Flame, color: 'text-amber-400', bg: 'bg-amber-500/10' },
        ].map((stat) => (
          <div key={stat.label} className="card">
            <div className={`w-10 h-10 ${stat.bg} rounded-xl flex items-center justify-center mb-3`}>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <p className="font-sora text-2xl font-bold text-white mb-1">{stat.value}</p>
            <p className="text-primary-400 text-xs">{stat.label}</p>
          </div>
        ))}
      </motion.div>

      {/* Upgrade Prompt (free users) */}
      {user?.plan === 'free' && (
        <motion.div {...fadeUp} transition={{ delay: 0.2 }} className="card bg-gradient-to-r from-indigo-500/10 to-violet-500/10 border-indigo-500/20">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <h3 className="font-sora font-bold text-white mb-1">🚀 Unlock 200 monthly generations</h3>
              <p className="text-primary-400 text-sm">Upgrade to Pro for $19/month — 20x more credits, all templates, SEO tools & more.</p>
            </div>
            <Link to="/pricing" className="btn-primary whitespace-nowrap">Upgrade to Pro</Link>
          </div>
        </motion.div>
      )}

      {/* Quick Generate */}
      <motion.div {...fadeUp} transition={{ delay: 0.2 }}>
        <h2 className="font-sora font-bold text-white mb-4 flex items-center gap-2"><Sparkles className="w-5 h-5 text-indigo-400" /> Quick Generate</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {QUICK_ACTIONS.map((action) => (
            <Link key={action.label} to={action.href}
              className="card hover:border-indigo-500/30 transition-all group flex flex-col items-center text-center p-4 cursor-pointer">
              <span className="text-3xl mb-2 group-hover:scale-110 transition-transform">{action.emoji}</span>
              <span className="text-sm font-medium text-primary-300 group-hover:text-white transition-colors">{action.label}</span>
            </Link>
          ))}
        </div>
      </motion.div>

      {/* Recent Content */}
      <motion.div {...fadeUp} transition={{ delay: 0.3 }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-sora font-bold text-white flex items-center gap-2"><Clock className="w-5 h-5 text-primary-400" /> Recent Content</h2>
          <Link to="/dashboard/content" className="text-indigo-400 hover:text-indigo-300 text-sm flex items-center gap-1 transition-colors">View all <ArrowRight className="w-4 h-4" /></Link>
        </div>
        {isLoading ? (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => <div key={i} className="card animate-pulse h-16" />)}
          </div>
        ) : stats?.recentContent?.length === 0 ? (
          <div className="card text-center py-12">
            <Sparkles className="w-12 h-12 text-primary-600 mx-auto mb-3" />
            <p className="text-primary-400 mb-4">No content yet. Generate your first piece!</p>
            <Link to="/dashboard/generate" className="btn-primary">Generate Content</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {stats?.recentContent?.map((item) => (
              <div key={item._id} className="card flex items-center justify-between gap-4 py-4">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-xl">{item.type === 'blog' ? '📝' : item.type === 'email' ? '📧' : item.type === 'ad' ? '📢' : item.type === 'social' ? '📱' : '✍️'}</span>
                  <div className="min-w-0">
                    <p className="text-white font-medium text-sm truncate">{item.title || item.prompt?.substring(0, 60)}</p>
                    <p className="text-primary-500 text-xs capitalize">{item.type} · {item.wordCount} words · {new Date(item.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
                <Link to={`/dashboard/generate`} className="text-indigo-400 hover:text-indigo-300 text-xs flex items-center gap-1 flex-shrink-0 transition-colors">
                  Edit <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  )
}
