import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useAuthStore } from './store/authStore'

// Layouts
import PublicLayout from './components/layout/PublicLayout'
import DashboardLayout from './components/layout/DashboardLayout'

// Public Pages
import HomePage from './pages/public/HomePage'
import AboutPage from './pages/public/AboutPage'
import FeaturesPage from './pages/public/FeaturesPage'
import PricingPage from './pages/public/PricingPage'
import ContactPage from './pages/public/ContactPage'
import BlogListPage from './pages/public/BlogListPage'
import BlogDetailPage from './pages/public/BlogDetailPage'
import Careers from './pages/public/Careers'
import SignInPage from './pages/public/SignInPage'
import SignUpPage from './pages/public/SignUpPage'
import ForgotPasswordPage from './pages/public/ForgotPasswordPage'
import ResetPasswordPage from './pages/public/ResetPasswordPage'

// Policy Pages
import PrivacyPolicyPage from './pages/public/policy/PrivacyPolicyPage'
import TermsOfServicePage from './pages/public/policy/TermsOfServicePage'
import CookiePolicyPage from './pages/public/policy/CookiePolicyPage'
import RefundPolicyPage from './pages/public/policy/RefundPolicyPage'
import AcceptableUsePage from './pages/public/policy/AcceptableUsePage'

// Dashboard Pages
import DashboardHome from './pages/dashboard/DashboardHome'
import GeneratorPage from './pages/dashboard/GeneratorPage'
import MyContentPage from './pages/dashboard/MyContentPage'
import BlogEditorPage from './pages/dashboard/BlogEditorPage'
import TemplatesPage from './pages/dashboard/TemplatesPage'
import BillingPage from './pages/dashboard/BillingPage'
import SettingsPage from './pages/dashboard/SettingsPage'
import NotFoundPage from './pages/public/NotFoundPage'

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuthStore()
  return isAuthenticated ? children : <Navigate to="/signin" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" toastOptions={{
        style: { background: '#1e293b', color: '#fff', border: '1px solid #334155' },
        success: { iconTheme: { primary: '#10B981', secondary: '#fff' } },
        error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } }
      }} />
      <Routes>
        {/* Public */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/features" element={<FeaturesPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/blog" element={<BlogListPage />} />
          <Route path="/blog/:slug" element={<BlogDetailPage />} />
          <Route path="/careers" element={<Careers />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/terms-of-service" element={<TermsOfServicePage />} />
          <Route path="/cookie-policy" element={<CookiePolicyPage />} />
          <Route path="/refund-policy" element={<RefundPolicyPage />} />
          <Route path="/acceptable-use" element={<AcceptableUsePage />} />
        </Route>
        {/* Auth */}
        <Route path="/signin" element={<SignInPage />} />
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
        {/* Dashboard */}
        <Route path="/dashboard" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
          <Route index element={<DashboardHome />} />
          <Route path="generate" element={<GeneratorPage />} />
          <Route path="content" element={<MyContentPage />} />
          <Route path="editor" element={<BlogEditorPage />} />
          <Route path="editor/:id" element={<BlogEditorPage />} />
          <Route path="templates" element={<TemplatesPage />} />
          <Route path="billing" element={<BillingPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}
