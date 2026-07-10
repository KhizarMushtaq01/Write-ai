import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { Settings, User, Lock, Bell, Key, Trash2, Eye, EyeOff, Loader2, Copy, AlertTriangle } from 'lucide-react'
import api from '../../api/axios'
import { useAuthStore } from '../../store/authStore'
import { useNavigate } from 'react-router-dom'

const Section = ({ title, desc, children }) => (
  <div className="card space-y-5">
    <div className="border-b border-primary-700/50 pb-4">
      <h3 className="font-sora font-semibold text-white">{title}</h3>
      {desc && <p className="text-primary-400 text-sm mt-0.5">{desc}</p>}
    </div>
    {children}
  </div>
)

export default function SettingsPage() {
  const { user, updateUser, logout } = useAuthStore()
  const navigate = useNavigate()
  const [loadingSection, setLoadingSection] = useState('')
  const [showPw, setShowPw] = useState({ current: false, new: false, confirm: false })
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState('')

  const profileForm = useForm({ defaultValues: { name: user?.name || '', email: user?.email || '' } })
  const passwordForm = useForm()
  const notifForm = useForm({ defaultValues: user?.notificationPrefs || { emailUpdates: true, weeklyDigest: true, productNews: false } })

  const onProfileSave = async (data) => {
    setLoadingSection('profile')
    try {
      const res = await api.put('/users/profile', { name: data.name })
      updateUser({ name: res.data.data.name })
      toast.success('Profile updated!')
    } catch (err) { toast.error(err.response?.data?.message || 'Update failed') }
    finally { setLoadingSection('') }
  }

  const onPasswordChange = async (data) => {
    if (data.newPassword !== data.confirmPassword) { toast.error('Passwords do not match'); return }
    setLoadingSection('password')
    try {
      await api.put('/users/change-password', { currentPassword: data.currentPassword, newPassword: data.newPassword })
      toast.success('Password changed successfully!')
      passwordForm.reset()
    } catch (err) { toast.error(err.response?.data?.message || 'Password change failed') }
    finally { setLoadingSection('') }
  }

  const onNotifSave = async (data) => {
    setLoadingSection('notif')
    try {
      await api.put('/users/profile', { notificationPrefs: data })
      updateUser({ notificationPrefs: data })
      toast.success('Notification preferences saved!')
    } catch (err) { toast.error('Failed to save preferences') }
    finally { setLoadingSection('') }
  }

  const handleDeleteAccount = async () => {
    if (deleteConfirm !== 'DELETE') { toast.error('Type DELETE to confirm'); return }
    setLoadingSection('delete')
    try {
      await api.delete('/users/account')
      logout()
      toast.success('Account deleted. We\'re sorry to see you go.')
      navigate('/')
    } catch (err) { toast.error(err.response?.data?.message || 'Delete failed') }
    finally { setLoadingSection('') }
  }

  const copyApiKey = () => {
    navigator.clipboard.writeText(user?.apiKey || '')
    toast.success('API key copied!')
  }

  const fadeUp = { initial: { opacity: 0, y: 15 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.35 } }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="font-sora text-2xl font-bold text-white mb-1 flex items-center gap-2">
          <Settings className="w-6 h-6 text-indigo-400" /> Settings
        </h1>
        <p className="text-primary-400 text-sm">Manage your account settings and preferences</p>
      </div>

      {/* Profile */}
      <motion.div {...fadeUp}>
        <Section title="Profile Information" desc="Update your name and public profile details.">
          <form onSubmit={profileForm.handleSubmit(onProfileSave)} className="space-y-4">
            <div className="flex items-center gap-4 mb-2">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-sora font-bold text-2xl">
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <div>
                <p className="font-semibold text-white">{user?.name}</p>
                <p className="text-primary-400 text-sm capitalize">{user?.plan} plan · {user?.credits} credits</p>
              </div>
            </div>
            <div>
              <label className="label">Full Name</label>
              <input type="text" className="input-field" {...profileForm.register('name', { required: true, minLength: 2 })} />
            </div>
            <div>
              <label className="label">Email Address</label>
              <input type="email" className="input-field opacity-60" value={user?.email} disabled />
              <p className="text-primary-500 text-xs mt-1">Email cannot be changed. Contact support if needed.</p>
            </div>
            <div className="flex items-center gap-2">
              <button type="submit" disabled={loadingSection === 'profile'} className="btn-primary py-2 px-5 text-sm flex items-center gap-2">
                {loadingSection === 'profile' ? <Loader2 className="w-4 h-4 animate-spin" /> : <User className="w-4 h-4" />}
                Save Profile
              </button>
              <span className={`text-xs px-2 py-1 rounded-full ${user?.isVerified ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>
                {user?.isVerified ? '✓ Email Verified' : '⚠ Email Not Verified'}
              </span>
            </div>
          </form>
        </Section>
      </motion.div>

      {/* Password */}
      <motion.div {...fadeUp} transition={{ delay: 0.1 }}>
        <Section title="Change Password" desc="Use a strong password with at least 6 characters.">
          <form onSubmit={passwordForm.handleSubmit(onPasswordChange)} className="space-y-4">
            {[
              { name: 'currentPassword', label: 'Current Password', key: 'current' },
              { name: 'newPassword', label: 'New Password', key: 'new' },
              { name: 'confirmPassword', label: 'Confirm New Password', key: 'confirm' },
            ].map(({ name, label, key }) => (
              <div key={name}>
                <label className="label">{label}</label>
                <div className="relative">
                  <input type={showPw[key] ? 'text' : 'password'} placeholder="••••••••" className="input-field pr-12"
                    {...passwordForm.register(name, { required: true, minLength: key !== 'current' ? 6 : 1 })} />
                  <button type="button" onClick={() => setShowPw(p => ({ ...p, [key]: !p[key] }))} className="absolute right-3 top-1/2 -translate-y-1/2 text-primary-400 hover:text-white">
                    {showPw[key] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            ))}
            <button type="submit" disabled={loadingSection === 'password'} className="btn-primary py-2 px-5 text-sm flex items-center gap-2">
              {loadingSection === 'password' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
              Change Password
            </button>
          </form>
        </Section>
      </motion.div>

      {/* Notifications */}
      <motion.div {...fadeUp} transition={{ delay: 0.15 }}>
        <Section title="Notification Preferences" desc="Choose what emails you'd like to receive from WriteAI.">
          <form onSubmit={notifForm.handleSubmit(onNotifSave)} className="space-y-4">
            {[
              { name: 'emailUpdates', label: 'Product Updates', desc: 'New features, improvements, and releases' },
              { name: 'weeklyDigest', label: 'Weekly Digest', desc: 'Your weekly usage summary and tips' },
              { name: 'productNews', label: 'Marketing & News', desc: 'Promotions, offers, and company news' },
            ].map(({ name, label, desc }) => (
              <label key={name} className="flex items-center justify-between cursor-pointer p-3 rounded-xl hover:bg-primary-700/30 transition-all">
                <div>
                  <p className="text-white font-medium text-sm">{label}</p>
                  <p className="text-primary-400 text-xs">{desc}</p>
                </div>
                <input type="checkbox" className="w-5 h-5 accent-indigo-500 rounded" {...notifForm.register(name)} />
              </label>
            ))}
            <button type="submit" disabled={loadingSection === 'notif'} className="btn-primary py-2 px-5 text-sm flex items-center gap-2">
              {loadingSection === 'notif' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Bell className="w-4 h-4" />}
              Save Preferences
            </button>
          </form>
        </Section>
      </motion.div>

      {/* API Key */}
      <motion.div {...fadeUp} transition={{ delay: 0.2 }}>
        <Section title="API Access" desc="Use your API key to integrate WriteAI into your applications.">
          <div>
            <label className="label">Your API Key</label>
            <div className="flex gap-2">
              <input type="password" value={user?.apiKey || '••••••••••••••••••••••••'} readOnly className="input-field font-mono text-sm flex-1 opacity-80" />
              <button onClick={copyApiKey} className="btn-secondary py-2 px-4 text-sm flex items-center gap-2 flex-shrink-0">
                <Copy className="w-4 h-4" /> Copy
              </button>
            </div>
            <p className="text-primary-500 text-xs mt-2">Keep your API key secret. Do not share it publicly or commit it to version control.</p>
          </div>
        </Section>
      </motion.div>

      {/* Danger Zone */}
      <motion.div {...fadeUp} transition={{ delay: 0.25 }}>
        <div className="card border-red-500/20">
          <div className="border-b border-red-500/10 pb-4 mb-5">
            <h3 className="font-sora font-semibold text-red-400">Danger Zone</h3>
            <p className="text-primary-400 text-sm mt-0.5">Irreversible actions — proceed with caution.</p>
          </div>
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-white font-medium text-sm">Delete Account</p>
              <p className="text-primary-400 text-xs">Permanently delete your account and all generated content. This cannot be undone.</p>
            </div>
            <button onClick={() => setShowDeleteModal(true)} className="bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 flex-shrink-0">
              <Trash2 className="w-4 h-4" /> Delete Account
            </button>
          </div>
        </div>
      </motion.div>

      {/* Delete Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center px-4" onClick={() => setShowDeleteModal(false)}>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="bg-primary-800 border border-red-500/20 rounded-2xl p-8 max-w-md w-full" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-red-400" />
              </div>
              <div>
                <h2 className="font-sora text-xl font-bold text-white">Delete Account</h2>
                <p className="text-red-400 text-sm">This is permanent and cannot be undone.</p>
              </div>
            </div>
            <p className="text-primary-400 text-sm mb-5">
              This will permanently delete your WriteAI account, all generated content, and cancel any active subscriptions.
            </p>
            <div className="mb-5">
              <label className="label text-red-400">Type <strong>DELETE</strong> to confirm</label>
              <input type="text" placeholder="DELETE" value={deleteConfirm} onChange={e => setDeleteConfirm(e.target.value)}
                className="input-field border-red-500/30 focus:border-red-500" />
            </div>
            <div className="flex gap-3">
              <button onClick={() => { setShowDeleteModal(false); setDeleteConfirm('') }} className="btn-secondary flex-1">Cancel</button>
              <button onClick={handleDeleteAccount} disabled={deleteConfirm !== 'DELETE' || loadingSection === 'delete'}
                className="flex-1 bg-red-500 hover:bg-red-600 disabled:opacity-40 disabled:cursor-not-allowed text-white py-2.5 rounded-xl font-semibold transition-all flex items-center justify-center gap-2">
                {loadingSection === 'delete' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                Delete Forever
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}
