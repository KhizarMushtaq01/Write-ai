import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { Save, Eye, Tag, Loader2, PenTool } from 'lucide-react'
import api from '../../api/axios'

// Dynamically import React Quill to avoid SSR issues
let ReactQuill
try { ReactQuill = require('react-quill') } catch {}

const MODULES = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ list: 'ordered' }, { list: 'bullet' }],
    ['blockquote', 'code-block'],
    ['link', 'image'],
    ['clean']
  ]
}

const SEO_WORDS_TARGET = 1000

export default function BlogEditorPage() {
  const { register, handleSubmit, watch, formState: { errors } } = useForm({ defaultValues: { status: 'draft', category: 'AI' } })
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [tags, setTags] = useState([])
  const [tagInput, setTagInput] = useState('')
  const title = watch('title') || ''
  const wordCount = content.replace(/<[^>]+>/g, '').trim().split(/\s+/).filter(Boolean).length
  const seoScore = Math.min(100, Math.round((wordCount / SEO_WORDS_TARGET) * 60 + (title.length > 30 ? 20 : 10) + (tags.length > 0 ? 20 : 0)))

  const addTag = (e) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault()
      if (!tags.includes(tagInput.trim())) setTags([...tags, tagInput.trim()])
      setTagInput('')
    }
  }

  const onSubmit = async (data) => {
    if (!content || content === '<p><br></p>') { toast.error('Please add some content'); return }
    setLoading(true)
    try {
      await api.post('/blogs', { ...data, content, tags })
      toast.success(data.status === 'published' ? 'Blog post published!' : 'Draft saved!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save blog')
    } finally { setLoading(false) }
  }

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-sora text-2xl font-bold text-white flex items-center gap-2"><PenTool className="w-6 h-6 text-indigo-400" /> Blog Editor</h1>
          <p className="text-primary-400 text-sm">Write and publish blog posts</p>
        </div>
        <div className="flex gap-3">
          <button onClick={handleSubmit(d => onSubmit({ ...d, status: 'draft' }))} className="btn-secondary flex items-center gap-2 py-2 text-sm">
            <Save className="w-4 h-4" /> Save Draft
          </button>
          <button onClick={handleSubmit(d => onSubmit({ ...d, status: 'published' }))} disabled={loading} className="btn-primary flex items-center gap-2 py-2 text-sm">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Eye className="w-4 h-4" />}
            Publish
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Main editor */}
        <div className="xl:col-span-2 space-y-4">
          <div>
            <input type="text" placeholder="Blog post title..." className="w-full bg-transparent border-b-2 border-primary-700 focus:border-indigo-500 outline-none text-3xl font-sora font-bold text-white py-3 placeholder-primary-600 transition-colors"
              {...register('title', { required: 'Title is required' })} />
            {errors.title && <p className="text-red-400 text-xs mt-1">{errors.title.message}</p>}
          </div>
          <div>
            <textarea rows={2} placeholder="Write a brief excerpt / meta description (max 300 chars)..." maxLength={300} className="input-field resize-none text-sm"
              {...register('excerpt')} />
          </div>
          <div>
            {ReactQuill ? (
              <ReactQuill theme="snow" value={content} onChange={setContent} modules={MODULES} placeholder="Start writing your blog post..." style={{ minHeight: '400px' }} />
            ) : (
              <textarea rows={20} value={content} onChange={e => setContent(e.target.value)} placeholder="Start writing your blog post..." className="input-field resize-none font-mono text-sm" />
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* SEO Score */}
          <div className="card">
            <h3 className="font-sora font-semibold text-white mb-3">SEO Score</h3>
            <div className="flex items-center gap-3 mb-3">
              <div className="relative w-16 h-16">
                <svg className="w-16 h-16 -rotate-90">
                  <circle cx="32" cy="32" r="28" stroke="#1e293b" strokeWidth="6" fill="none" />
                  <circle cx="32" cy="32" r="28" stroke={seoScore >= 70 ? '#10B981' : seoScore >= 40 ? '#f59e0b' : '#ef4444'} strokeWidth="6" fill="none"
                    strokeDasharray={`${(seoScore / 100) * 176} 176`} strokeLinecap="round" />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center font-sora font-bold text-white text-sm">{seoScore}</span>
              </div>
              <div>
                <p className={`font-semibold ${seoScore >= 70 ? 'text-emerald-400' : seoScore >= 40 ? 'text-amber-400' : 'text-red-400'}`}>
                  {seoScore >= 70 ? 'Good' : seoScore >= 40 ? 'Needs Work' : 'Poor'}
                </p>
                <p className="text-primary-500 text-xs">{wordCount} words</p>
              </div>
            </div>
            <ul className="space-y-1.5 text-xs">
              {[
                { label: 'Title length (30+ chars)', ok: title.length >= 30 },
                { label: 'Content (1000+ words)', ok: wordCount >= 1000 },
                { label: 'Tags added', ok: tags.length > 0 },
                { label: 'Excerpt filled', ok: true },
              ].map(({ label, ok }) => (
                <li key={label} className={`flex items-center gap-2 ${ok ? 'text-emerald-400' : 'text-primary-500'}`}>
                  <span>{ok ? '✓' : '○'}</span> {label}
                </li>
              ))}
            </ul>
          </div>

          {/* Metadata */}
          <div className="card space-y-4">
            <h3 className="font-sora font-semibold text-white">Post Settings</h3>
            <div>
              <label className="label">Category</label>
              <select className="input-field text-sm" {...register('category')}>
                {['AI', 'Marketing', 'Writing', 'SEO', 'Business', 'Technology', 'Tips'].map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Tags</label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {tags.map(tag => (
                  <span key={tag} className="text-xs bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded-full flex items-center gap-1">
                    #{tag} <button onClick={() => setTags(tags.filter(t => t !== tag))} className="hover:text-red-400 ml-1">×</button>
                  </span>
                ))}
              </div>
              <input type="text" placeholder="Type tag + Enter" value={tagInput} onChange={e => setTagInput(e.target.value)} onKeyDown={addTag}
                className="input-field text-sm" />
            </div>
            <div>
              <label className="label">Cover Image URL</label>
              <input type="url" placeholder="https://..." className="input-field text-sm" {...register('coverImage')} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
