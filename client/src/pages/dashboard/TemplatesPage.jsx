import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Library } from 'lucide-react'

const TEMPLATES = [
  { id: 1, title: 'SEO Blog Post', type: 'blog', category: 'Blog', desc: 'Fully structured SEO blog with H2s, intro, body, and CTA.', tone: 'professional', length: 'long', prompt: 'Write a comprehensive SEO-optimized blog post about' },
  { id: 2, title: 'Listicle Article', type: 'blog', category: 'Blog', desc: '10 tips / 7 ways style engaging list article.', tone: 'friendly', length: 'medium', prompt: 'Write a listicle blog post with 10 tips about' },
  { id: 3, title: 'Cold Outreach Email', type: 'email', category: 'Email', desc: 'Personalized B2B cold email that gets replies.', tone: 'professional', length: 'short', prompt: 'Write a cold outreach email for' },
  { id: 4, title: 'Newsletter Email', type: 'email', category: 'Email', desc: 'Weekly newsletter with insights and CTAs.', tone: 'friendly', length: 'medium', prompt: 'Write a weekly newsletter email about' },
  { id: 5, title: 'Facebook Ad Copy', type: 'ad', category: 'Ads', desc: 'High-converting Facebook/Instagram ad copy.', tone: 'persuasive', length: 'short', prompt: 'Write a Facebook ad for' },
  { id: 6, title: 'Google Search Ad', type: 'ad', category: 'Ads', desc: 'RSA headlines and descriptions for Google Ads.', tone: 'persuasive', length: 'short', prompt: 'Write Google search ad headlines and descriptions for' },
  { id: 7, title: 'LinkedIn Post', type: 'social', category: 'Social', desc: 'Thought leadership LinkedIn content that gets shares.', tone: 'professional', length: 'short', prompt: 'Write a LinkedIn post about' },
  { id: 8, title: 'Instagram Caption', type: 'social', category: 'Social', desc: 'Engaging IG caption with hashtags.', tone: 'friendly', length: 'short', prompt: 'Write an Instagram caption for' },
  { id: 9, title: 'Twitter/X Thread', type: 'social', category: 'Social', desc: 'Viral 10-tweet thread with hook and CTA.', tone: 'conversational', length: 'medium', prompt: 'Write a Twitter thread about' },
  { id: 10, title: 'Amazon Product Desc', type: 'product', category: 'Ecommerce', desc: 'Bullet-point and long description for Amazon.', tone: 'persuasive', length: 'medium', prompt: 'Write an Amazon product description for' },
  { id: 11, title: 'Shopify Product Page', type: 'product', category: 'Ecommerce', desc: 'Benefit-focused copy for Shopify stores.', tone: 'friendly', length: 'medium', prompt: 'Write a Shopify product description for' },
  { id: 12, title: 'Meta Description', type: 'seo', category: 'SEO', desc: 'Click-worthy meta description under 160 chars.', tone: 'professional', length: 'short', prompt: 'Write an SEO meta description for a page about' },
  { id: 13, title: 'Landing Page Hero', type: 'custom', category: 'Website', desc: 'Headline + subheadline + CTA for landing page.', tone: 'persuasive', length: 'short', prompt: 'Write landing page hero copy for' },
  { id: 14, title: 'About Us Page', type: 'custom', category: 'Website', desc: 'Compelling company story and mission statement.', tone: 'professional', length: 'medium', prompt: 'Write an About Us page for' },
  { id: 15, title: 'Press Release', type: 'custom', category: 'PR', desc: 'Formal AP-style press release.', tone: 'formal', length: 'medium', prompt: 'Write a press release announcing' },
  { id: 16, title: 'Job Description', type: 'custom', category: 'HR', desc: 'Attractive job listing that attracts top talent.', tone: 'professional', length: 'medium', prompt: 'Write a job description for' },
  { id: 17, title: 'Case Study', type: 'blog', category: 'Blog', desc: 'Problem-solution-result customer success story.', tone: 'professional', length: 'long', prompt: 'Write a case study about' },
  { id: 18, title: 'YouTube Script', type: 'custom', category: 'Video', desc: 'Engaging video script with hook, body, CTA.', tone: 'conversational', length: 'medium', prompt: 'Write a YouTube video script about' },
  { id: 19, title: 'Podcast Show Notes', type: 'custom', category: 'Podcast', desc: 'SEO show notes with timestamps and resources.', tone: 'friendly', length: 'medium', prompt: 'Write podcast show notes for an episode about' },
  { id: 20, title: 'Welcome Email Series', type: 'email', category: 'Email', desc: '3-email onboarding sequence for new subscribers.', tone: 'friendly', length: 'long', prompt: 'Write a 3-email welcome series for' },
]

const CATEGORIES = ['All', 'Blog', 'Email', 'Ads', 'Social', 'Ecommerce', 'SEO', 'Website', 'PR', 'HR', 'Video', 'Podcast']

export default function TemplatesPage() {
  const [cat, setCat] = useState('All')
  const [search, setSearch] = useState('')
  const navigate = useNavigate()
  const filtered = TEMPLATES.filter(t => (cat === 'All' || t.category === cat) && (!search || t.title.toLowerCase().includes(search.toLowerCase()) || t.desc.toLowerCase().includes(search.toLowerCase())))

  const handleUse = (t) => {
    navigate(`/dashboard/generate?type=${t.type}&prompt=${encodeURIComponent(t.prompt)}&tone=${t.tone}&length=${t.length}`)
  }

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="font-sora text-2xl font-bold text-white mb-1 flex items-center gap-2"><Library className="w-6 h-6 text-indigo-400" /> Templates</h1>
        <p className="text-primary-400 text-sm">Choose a template to pre-fill the generator</p>
      </div>
      <div className="flex gap-3 flex-wrap">
        <input type="text" placeholder="Search templates..." value={search} onChange={e => setSearch(e.target.value)} className="input-field py-2.5 text-sm flex-1 min-w-[200px]" />
      </div>
      <div className="flex gap-2 flex-wrap">
        {CATEGORIES.map(c => (
          <button key={c} onClick={() => setCat(c)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${cat === c ? 'bg-indigo-500 text-white' : 'bg-primary-800 text-primary-400 hover:bg-primary-700'}`}>{c}</button>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map((t, i) => (
          <motion.div key={t.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
            className="card hover:border-indigo-500/30 transition-all group cursor-pointer flex flex-col" onClick={() => handleUse(t)}>
            <div className="flex items-start gap-2 mb-2">
              <span className="text-xl">{t.type === 'blog' ? '📝' : t.type === 'email' ? '📧' : t.type === 'ad' ? '📢' : t.type === 'social' ? '📱' : t.type === 'product' ? '🛍️' : t.type === 'seo' ? '🔍' : '✍️'}</span>
              <div className="flex-1">
                <p className="text-xs text-indigo-400 font-medium">{t.category}</p>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${t.length === 'short' ? 'bg-emerald-500/10 text-emerald-400' : t.length === 'medium' ? 'bg-indigo-500/10 text-indigo-400' : 'bg-violet-500/10 text-violet-400'}`}>{t.length}</span>
            </div>
            <h3 className="font-sora font-semibold text-white text-sm mb-1 group-hover:text-indigo-400 transition-colors">{t.title}</h3>
            <p className="text-primary-400 text-xs leading-relaxed flex-1">{t.desc}</p>
            <div className="mt-3 pt-3 border-t border-primary-700/30">
              <span className="text-indigo-400 text-xs font-semibold group-hover:underline">Use Template →</span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
