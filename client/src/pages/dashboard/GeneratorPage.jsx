import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { motion } from 'framer-motion'
import { Sparkles, Copy, Download, Save, Loader2, RotateCcw, AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../api/axios'
import { useAuthStore } from '../../store/authStore'

const CONTENT_TYPES = [
  { value: 'blog', label: '📝 Blog Post', desc: 'Long-form SEO-optimized article' },
  { value: 'email', label: '📧 Email', desc: 'Marketing or outreach email' },
  { value: 'ad', label: '📢 Ad Copy', desc: 'Google, Facebook, or display ads' },
  { value: 'social', label: '📱 Social Media', desc: 'Platform-ready social posts' },
  { value: 'product', label: '🛍️ Product Description', desc: 'Ecommerce product copy' },
  { value: 'seo', label: '🔍 SEO Content', desc: 'Keyword-optimized web content' },
  { value: 'custom', label: '✍️ Custom', desc: 'Free-form AI writing' },
]
const TONES = ['professional', 'friendly', 'formal', 'conversational', 'persuasive', 'humorous', 'authoritative', 'empathetic']
const LENGTHS = [{ value: 'short', label: 'Short (400–600w)', cost: 1 }, { value: 'medium', label: 'Medium (800–1200w)', cost: 2 }, { value: 'long', label: 'Long (1500–2500w)', cost: 4 }]
const LANGUAGES = ['English', 'Spanish', 'French', 'German', 'Portuguese', 'Italian', 'Dutch', 'Japanese', 'Korean', 'Chinese', 'Arabic', 'Hindi', 'Russian']

export default function GeneratorPage() {
  const [searchParams] = useSearchParams()
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    defaultValues: { type: searchParams.get('type') || 'blog', tone: 'professional', length: 'medium', language: 'English' }
  })
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)
  const [wordCount, setWordCount] = useState(0)
  const [creditsUsed, setCreditsUsed] = useState(0)
  const { user, updateUser } = useAuthStore()
  const selectedLength = watch('length')
  const creditCost = LENGTHS.find(l => l.value === selectedLength)?.cost || 2

  useEffect(() => {
    const type = searchParams.get('type')
    if (type) setValue('type', type)
  }, [searchParams])

  const onSubmit = async (data) => {
    if (user?.credits < creditCost) {
      toast.error(`Not enough credits. This needs ${creditCost} credits. Current: ${user?.credits}`); return
    }
    setLoading(true); setResult('')
    try {
      const keywords = data.keywords ? data.keywords.split(',').map(k => k.trim()).filter(Boolean) : []
      const res = await api.post('/content/generate', { ...data, keywords })
      const { content } = res.data.data
      setResult(content.result)
      setWordCount(content.wordCount)
      setCreditsUsed(content.creditsUsed)
      updateUser({ credits: res.data.data.creditsRemaining })
      toast.success(`Content generated! ${content.wordCount} words · ${content.creditsUsed} credit(s) used`)
    } catch (err) {
      const msg = err.response?.data?.message || 'Generation failed'
      toast.error(msg)
      if (err.response?.status === 402) toast.error('Upgrade your plan for more credits', { duration: 5000 })
    } finally { setLoading(false) }
  }

  const handleCopy = () => { navigator.clipboard.writeText(result); toast.success('Copied to clipboard!') }
  const handleDownload = () => {
    const blob = new Blob([result], { type: 'text/plain' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob)
    a.download = 'writeai-content.txt'; a.click()
    toast.success('Downloaded!')
  }
  const handleSave = async () => {
    try {
      await api.put('/content/last', { isSaved: true })
      toast.success('Saved to library!')
    } catch { toast.error('Save failed') }
  }

  return (
    <div className="max-w-6xl space-y-6">
      <div>
        <h1 className="font-sora text-2xl font-bold text-white mb-1 flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-indigo-400" /> AI Content Generator
        </h1>
        <p className="text-primary-400 text-sm">Fill in the details below and click Generate to create your content.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        {/* Form */}
        <div className="xl:col-span-2">
          <form onSubmit={handleSubmit(onSubmit)} className="card space-y-5">
            <div>
              <label className="label">Content Type</label>
              <div className="grid grid-cols-1 gap-2">
                {CONTENT_TYPES.map(ct => (
                  <label key={ct.value} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${watch('type') === ct.value ? 'border-indigo-500 bg-indigo-500/10' : 'border-primary-700 hover:border-primary-600'}`}>
                    <input type="radio" value={ct.value} {...register('type')} className="sr-only" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white">{ct.label}</p>
                      <p className="text-xs text-primary-500 truncate">{ct.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <label className="label">Topic / Prompt *</label>
              <textarea rows={3} placeholder="e.g. The benefits of remote work for productivity and mental health" className="input-field resize-none"
                {...register('topic', { required: 'Topic is required', minLength: { value: 10, message: 'Please be more specific (min 10 chars)' } })} />
              {errors.topic && <p className="text-red-400 text-xs mt-1">{errors.topic.message}</p>}
            </div>
            <div>
              <label className="label">Keywords <span className="text-primary-500 font-normal">(comma-separated)</span></label>
              <input type="text" placeholder="e.g. remote work, productivity, work from home" className="input-field" {...register('keywords')} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Tone</label>
                <select className="input-field capitalize" {...register('tone')}>
                  {TONES.map(t => <option key={t} value={t} className="capitalize">{t}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Language</label>
                <select className="input-field" {...register('language')}>
                  {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="label">Length</label>
              <div className="space-y-2">
                {LENGTHS.map(l => (
                  <label key={l.value} className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${watch('length') === l.value ? 'border-indigo-500 bg-indigo-500/10' : 'border-primary-700 hover:border-primary-600'}`}>
                    <div className="flex items-center gap-2">
                      <input type="radio" value={l.value} {...register('length')} className="accent-indigo-500" />
                      <span className="text-sm text-white">{l.label}</span>
                    </div>
                    <span className="text-xs text-indigo-400 font-semibold">{l.cost} credit{l.cost > 1 ? 's' : ''}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between text-sm text-primary-400 pt-1">
              <span>Credits: <span className="text-white font-semibold">{user?.credits || 0}</span></span>
              <span>Cost: <span className="text-indigo-400 font-semibold">{creditCost} credit{creditCost > 1 ? 's' : ''}</span></span>
            </div>
            <button type="submit" disabled={loading || (user?.credits || 0) < creditCost}
              className="btn-primary w-full py-3 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed">
              {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Generating...</> : <><Sparkles className="w-5 h-5" /> Generate Content</>}
            </button>
            {(user?.credits || 0) < creditCost && (
              <p className="text-amber-400 text-xs flex items-center gap-1"><AlertCircle className="w-4 h-4" /> Not enough credits. <a href="/pricing" className="underline">Upgrade your plan</a></p>
            )}
          </form>
        </div>

        {/* Output */}
        <div className="xl:col-span-3">
          <div className="card h-full flex flex-col min-h-[500px]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-sora font-semibold text-white">Generated Content</h3>
              {result && (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-primary-500">{wordCount} words · {creditsUsed} credits used</span>
                  <div className="flex gap-1">
                    {[
                      { icon: Copy, label: 'Copy', action: handleCopy },
                      { icon: Download, label: 'Download', action: handleDownload },
                      { icon: RotateCcw, label: 'Regenerate', action: handleSubmit(onSubmit) },
                    ].map(({ icon: Icon, label, action }) => (
                      <button key={label} onClick={action} title={label}
                        className="w-9 h-9 rounded-lg bg-primary-700 hover:bg-primary-600 border border-primary-600 flex items-center justify-center text-primary-300 hover:text-white transition-all">
                        <Icon className="w-4 h-4" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="flex-1 relative">
              {loading ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                    <Sparkles className="w-8 h-8 text-indigo-400 animate-pulse" />
                  </div>
                  <p className="text-primary-400 text-sm">AI is crafting your content...</p>
                  <div className="flex gap-1">
                    {[0, 1, 2].map(i => <div key={i} className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: `${i * 0.2}s` }} />)}
                  </div>
                </div>
              ) : result ? (
                <textarea
                  value={result}
                  onChange={e => setResult(e.target.value)}
                  className="w-full h-full min-h-[420px] bg-transparent text-primary-200 text-sm leading-relaxed resize-none focus:outline-none"
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <Sparkles className="w-16 h-16 text-primary-700 mb-4" />
                  <p className="text-primary-500 font-medium">Your generated content will appear here</p>
                  <p className="text-primary-600 text-sm mt-1">Fill in the form on the left and click Generate</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
