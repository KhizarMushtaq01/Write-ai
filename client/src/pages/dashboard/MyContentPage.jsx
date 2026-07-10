// MyContentPage.jsx
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Search, Grid, List, Trash2, Copy, Download, Edit, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../api/axios'

export default function MyContentPage() {
  const [view, setView] = useState('grid')
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState([])
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['my-content', search, typeFilter, page],
    queryFn: async () => {
      const params = new URLSearchParams({ page, limit: 12 })
      if (search) params.append('search', search)
      if (typeFilter) params.append('type', typeFilter)
      const res = await api.get(`/content?${params}`)
      return res.data.data
    }
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/content/${id}`),
    onSuccess: () => { queryClient.invalidateQueries(['my-content']); toast.success('Deleted') }
  })

  const bulkDeleteMutation = useMutation({
    mutationFn: () => api.delete('/content/bulk', { data: { ids: selected } }),
    onSuccess: () => { queryClient.invalidateQueries(['my-content']); setSelected([]); toast.success(`${selected.length} items deleted`) }
  })

  const typeEmoji = { blog: '📝', email: '📧', ad: '📢', social: '📱', product: '🛍️', seo: '🔍', custom: '✍️' }

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-sora text-2xl font-bold text-white">My Content Library</h1>
          <p className="text-primary-400 text-sm">{data?.total || 0} documents</p>
        </div>
        <div className="flex items-center gap-2">
          {selected.length > 0 && (
            <button onClick={() => bulkDeleteMutation.mutate()} className="btn-secondary text-sm text-red-400 border-red-500/30 flex items-center gap-2 py-2">
              {bulkDeleteMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
              Delete {selected.length}
            </button>
          )}
          <button onClick={() => setView('grid')} className={`p-2 rounded-lg transition-all ${view === 'grid' ? 'bg-indigo-500/20 text-indigo-400' : 'text-primary-400 hover:text-white'}`}><Grid className="w-5 h-5" /></button>
          <button onClick={() => setView('list')} className={`p-2 rounded-lg transition-all ${view === 'list' ? 'bg-indigo-500/20 text-indigo-400' : 'text-primary-400 hover:text-white'}`}><List className="w-5 h-5" /></button>
        </div>
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-400" />
          <input type="text" placeholder="Search content..." value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} className="input-field pl-10 py-2.5 text-sm" />
        </div>
        <select value={typeFilter} onChange={e => { setTypeFilter(e.target.value); setPage(1) }} className="input-field py-2.5 text-sm w-40">
          <option value="">All types</option>
          {['blog', 'email', 'ad', 'social', 'product', 'seo', 'custom'].map(t => <option key={t} value={t} className="capitalize">{t}</option>)}
        </select>
      </div>

      {isLoading ? (
        <div className={`grid ${view === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'} gap-4`}>
          {[...Array(6)].map((_, i) => <div key={i} className="card animate-pulse h-32" />)}
        </div>
      ) : data?.content?.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-primary-400 text-lg mb-4">No content found.</p>
        </div>
      ) : (
        <div className={`grid ${view === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'} gap-4`}>
          {data?.content?.map((item, i) => (
            <motion.div key={item._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
              className={`card hover:border-indigo-500/30 transition-all ${selected.includes(item._id) ? 'border-indigo-500/50 bg-indigo-500/5' : ''}`}>
              <div className="flex items-start gap-3">
                <input type="checkbox" checked={selected.includes(item._id)} onChange={e => setSelected(e.target.checked ? [...selected, item._id] : selected.filter(id => id !== item._id))}
                  className="mt-1 accent-indigo-500" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-lg">{typeEmoji[item.type] || '✍️'}</span>
                    <span className="text-xs text-indigo-400 capitalize font-medium">{item.type}</span>
                    <span className="text-xs text-primary-500 ml-auto">{item.wordCount}w</span>
                  </div>
                  <p className="text-white font-medium text-sm truncate">{item.title || item.prompt?.substring(0, 60)}</p>
                  <p className="text-primary-400 text-xs mt-0.5">{new Date(item.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
              <div className="flex gap-2 mt-3 pt-3 border-t border-primary-700/30">
                {[
                  { icon: Copy, action: () => { navigator.clipboard.writeText(item.result); toast.success('Copied!') } },
                  { icon: Download, action: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([item.result])); a.download = 'content.txt'; a.click() } },
                  { icon: Trash2, action: () => deleteMutation.mutate(item._id), cls: 'text-red-400 hover:text-red-300 hover:bg-red-500/10' },
                ].map(({ icon: Icon, action, cls = '' }, j) => (
                  <button key={j} onClick={action} className={`flex-1 py-1.5 rounded-lg text-primary-400 hover:text-white hover:bg-primary-700 transition-all flex items-center justify-center ${cls}`}>
                    <Icon className="w-4 h-4" />
                  </button>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {data?.pages > 1 && (
        <div className="flex justify-center gap-2">
          {[...Array(data.pages)].map((_, i) => (
            <button key={i} onClick={() => setPage(i + 1)}
              className={`w-9 h-9 rounded-lg text-sm ${page === i + 1 ? 'bg-indigo-500 text-white' : 'bg-primary-800 text-primary-400 hover:bg-primary-700'}`}>
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
