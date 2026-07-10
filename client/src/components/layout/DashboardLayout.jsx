import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuthStore } from '../../store/authStore'
import { Zap, LayoutDashboard, PenTool, FileText, BookOpen, Library, CreditCard, Settings, Menu, X, LogOut, ChevronRight, Sparkles } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../api/axios'

const SIDEBAR_LINKS = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'AI Generator', href: '/dashboard/generate', icon: Sparkles },
  { label: 'My Content', href: '/dashboard/content', icon: FileText },
  { label: 'Blog Editor', href: '/dashboard/editor', icon: PenTool },
  { label: 'Templates', href: '/dashboard/templates', icon: Library },
  { label: 'Billing', href: '/dashboard/billing', icon: CreditCard },
  { label: 'Settings', href: '/dashboard/settings', icon: Settings },
]

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { user, logout } = useAuthStore()
  const location = useLocation()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try { await api.post('/auth/logout') } catch {}
    logout()
    toast.success('Logged out successfully')
    navigate('/')
  }

  const Sidebar = ({ mobile = false }) => (
    <div className={`flex flex-col h-full ${mobile ? 'p-4' : 'p-6'}`}>
      <Link to="/" className="flex items-center gap-2 mb-8">
        <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-lg flex items-center justify-center">
          <Zap className="w-5 h-5 text-white" />
        </div>
        <span className="font-sora font-bold text-xl gradient-text">WriteAI</span>
      </Link>
      <nav className="flex-1 space-y-1">
        {SIDEBAR_LINKS.map(({ label, href, icon: Icon }) => {
          const active = location.pathname === href || (href !== '/dashboard' && location.pathname.startsWith(href))
          return (
            <Link key={href} to={href} onClick={() => setSidebarOpen(false)}
              className={`sidebar-link ${active ? 'active' : ''}`}>
              <Icon className="w-5 h-5 flex-shrink-0" />
              <span>{label}</span>
              {active && <ChevronRight className="w-4 h-4 ml-auto text-indigo-400" />}
            </Link>
          )
        })}
      </nav>
      {/* User info */}
      <div className="mt-auto pt-4 border-t border-primary-700/50">
        <div className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-primary-700/30 transition-all mb-2">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-bold text-sm">
            {user?.name?.[0]?.toUpperCase() || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{user?.name}</p>
            <p className="text-xs text-primary-400 capitalize">{user?.plan} plan</p>
          </div>
        </div>
        <button onClick={handleLogout} className="sidebar-link w-full text-red-400 hover:text-red-300 hover:bg-red-500/10">
          <LogOut className="w-5 h-5" /> Sign out
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex h-screen bg-primary-900 overflow-hidden">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-primary-800/30 border-r border-primary-700/50 flex-shrink-0">
        <Sidebar />
      </aside>

      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
            <motion.aside initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }} transition={{ type: 'spring', damping: 25 }}
              className="fixed left-0 top-0 bottom-0 w-72 bg-primary-800 border-r border-primary-700/50 z-50 lg:hidden overflow-y-auto">
              <Sidebar mobile />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="h-16 flex items-center gap-4 px-6 bg-primary-900/50 border-b border-primary-700/30 flex-shrink-0">
          <button className="lg:hidden text-primary-400 hover:text-white" onClick={() => setSidebarOpen(true)}>
            <Menu className="w-6 h-6" />
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-3">
            <span className={`text-xs px-3 py-1 rounded-full font-semibold capitalize ${user?.plan === 'free' ? 'bg-primary-700 text-primary-300' : user?.plan === 'pro' ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'}`}>
              {user?.plan}
            </span>
            <span className="text-sm text-primary-400">{user?.credits} credits</span>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
