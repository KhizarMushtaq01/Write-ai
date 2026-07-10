import { Outlet, Link, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuthStore } from '../../store/authStore'
import { Zap, Menu, X, Instagram, Mail, Linkedin } from 'lucide-react'
import { SiX } from 'react-icons/si'   // New X logo

const NAV_LINKS = [
  { label: 'Features', href: '/features' },
  { label: 'Pricing', href: '/pricing' },
  { label: 'Blog', href: '/blog' },
  { label: 'About', href: '/about' },
]

export default function PublicLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { isAuthenticated, logout } = useAuthStore()
  const location = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => { setMenuOpen(false) }, [location.pathname])

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar unchanged */}
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-primary-900/95 backdrop-blur-md border-b border-primary-800/50 shadow-xl' : ''}`}>
        <div className="container-max px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-lg flex items-center justify-center">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <span className="font-sora font-bold text-xl gradient-text">WriteAI</span>
            </Link>
            <nav className="hidden md:flex items-center gap-1">
              {NAV_LINKS.map(l => (
                <Link key={l.href} to={l.href} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${location.pathname === l.href ? 'text-white bg-indigo-500/10' : 'text-primary-300 hover:text-white hover:bg-primary-800'}`}>{l.label}</Link>
              ))}
            </nav>
            <div className="hidden md:flex items-center gap-3">
              {isAuthenticated ? (
                <>
                  <Link to="/dashboard" className="btn-primary text-sm py-2 px-4">Dashboard</Link>
                  <button onClick={logout} className="text-primary-400 hover:text-white text-sm transition-colors">Sign out</button>
                </>
              ) : (
                <>
                  <Link to="/signin" className="text-primary-300 hover:text-white text-sm font-medium transition-colors">Sign in</Link>
                  <Link to="/signup" className="btn-primary text-sm py-2 px-4">Get Started Free</Link>
                </>
              )}
            </div>
            <button className="md:hidden text-primary-300 hover:text-white p-2" onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
        <AnimatePresence>
          {menuOpen && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="md:hidden bg-primary-900/98 backdrop-blur-md border-b border-primary-800 px-4 py-4 flex flex-col gap-2">
              {NAV_LINKS.map(l => <Link key={l.href} to={l.href} className="px-4 py-3 rounded-lg text-primary-300 hover:text-white hover:bg-primary-800 font-medium transition-all">{l.label}</Link>)}
              <div className="border-t border-primary-800 mt-2 pt-4 flex flex-col gap-2">
                {isAuthenticated ? (
                  <Link to="/dashboard" className="btn-primary text-center">Dashboard</Link>
                ) : (
                  <>
                    <Link to="/signin" className="btn-secondary text-center">Sign In</Link>
                    <Link to="/signup" className="btn-primary text-center">Get Started Free</Link>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="flex-1 pt-16">
        <Outlet />
      </main>

      {/* Footer with new X logo and all social icons */}
      <footer className="bg-primary-900/80 border-t border-primary-800 mt-20">
        <div className="container-max section-padding py-16">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            <div className="col-span-1 md:col-span-1">
              <Link to="/" className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-lg flex items-center justify-center">
                  <Zap className="w-5 h-5 text-white" />
                </div>
                <span className="font-sora font-bold text-xl gradient-text">WriteAI</span>
              </Link>
              <p className="text-primary-400 text-sm leading-relaxed">Generate AI-powered content in seconds. Blogs, emails, ads, and more.</p>
              <div className="flex gap-3 mt-4">
                {/* X (new logo) */}
                <a href="https://x.com/writeai" target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-lg bg-primary-800 border border-primary-700 flex items-center justify-center text-primary-400 hover:text-white hover:border-indigo-500 transition-all">
                  <SiX className="w-4 h-4" />
                </a>
                {/* Instagram */}
                <a href="https://instagram.com/writeai" target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-lg bg-primary-800 border border-primary-700 flex items-center justify-center text-primary-400 hover:text-white hover:border-indigo-500 transition-all">
                  <Instagram className="w-4 h-4" />
                </a>
                {/* Email */}
                <a href="mailto:hello@writeai.com" className="w-9 h-9 rounded-lg bg-primary-800 border border-primary-700 flex items-center justify-center text-primary-400 hover:text-white hover:border-indigo-500 transition-all">
                  <Mail className="w-4 h-4" />
                </a>
                {/* LinkedIn */}
                <a href="https://linkedin.com/company/writeai" target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-lg bg-primary-800 border border-primary-700 flex items-center justify-center text-primary-400 hover:text-white hover:border-indigo-500 transition-all">
                  <Linkedin className="w-4 h-4" />
                </a>
              </div>
            </div>
            {[
              { title: 'Product', links: [['Features', '/features'], ['Pricing', '/pricing'], ['Blog', '/blog'], ['Templates', '/dashboard/templates']] },
              { title: 'Company', links: [['About Us', '/about'], ['Contact', '/contact'], ['Careers', '/careers']] },
              { title: 'Legal', links: [['Privacy Policy', '/privacy-policy'], ['Terms of Service', '/terms-of-service'], ['Cookie Policy', '/cookie-policy'], ['Refund Policy', '/refund-policy'], ['Acceptable Use', '/acceptable-use']] }
            ].map(col => (
              <div key={col.title}>
                <h4 className="font-sora font-semibold text-white mb-4">{col.title}</h4>
                <ul className="space-y-2">
                  {col.links.map(([label, href]) => <li key={label}><Link to={href} className="text-primary-400 hover:text-indigo-400 text-sm transition-colors">{label}</Link></li>)}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-primary-800 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-primary-500 text-sm">© {new Date().getFullYear()} WriteAI. All rights reserved.</p>
            <p className="text-primary-500 text-sm">Built with ❤️ and AI</p>
          </div>
        </div>
      </footer>
    </div>
  )
}