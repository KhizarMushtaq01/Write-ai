# ⚡ WriteAI — AI Content Generator & Blog Writer SaaS

A full-stack, production-ready SaaS application for AI-powered content creation, built with React + Vite (frontend) and Node.js + Express + MongoDB (backend), with Stripe and PayPal payments.

---

## 🚀 Tech Stack

| Layer       | Technology                                           |
|-------------|------------------------------------------------------|
| Frontend    | React 18 + Vite, React Router v6, TailwindCSS        |
| State       | Zustand + TanStack React Query                       |
| Forms       | React Hook Form                                      |
| Animations  | Framer Motion                                        |
| Backend     | Node.js + Express.js (REST API)                      |
| Database    | MongoDB + Mongoose ODM                               |
| Auth        | JWT + bcryptjs                                       |
| AI          | OpenAI GPT-4o (via openai npm package)               |
| Payments    | Stripe (card) + PayPal                               |
| Email       | Nodemailer (Gmail SMTP)                              |
| Rich Editor | React Quill                                          |

---

## 📁 Project Structure

```
writeai/
├── client/          # React + Vite frontend
│   ├── src/
│   │   ├── api/         # Axios instance
│   │   ├── components/  # Layout, common components
│   │   ├── pages/
│   │   │   ├── public/  # Home, About, Features, Pricing, Contact, Blog, Auth
│   │   │   │   └── policy/  # Privacy, Terms, Cookie, Refund, Acceptable Use
│   │   │   └── dashboard/   # Dashboard, Generator, Content, Editor, Templates, Billing, Settings
│   │   ├── store/       # Zustand auth store
│   │   └── App.jsx      # All routes
│   └── ...
└── server/          # Express.js backend
    ├── controllers/ # Auth, User, Content, Blog, Contact, Payment
    ├── models/      # User, Content, Blog, Contact, Subscription
    ├── routes/      # All API routes
    ├── services/    # OpenAI, Email, Stripe, PayPal
    ├── middleware/  # Auth, Rate limiter, Error handler
    └── server.js
```

---

## ⚙️ Setup Instructions

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd writeai
npm install           # root (concurrently)
cd server && npm install
cd ../client && npm install
```

### 2. Configure Environment Variables

**Server** — copy `server/.env.example` to `server/.env`:

```env
PORT=5000
MONGO_URI=mongodb+srv://USER:PASS@cluster.mongodb.net/writeai
JWT_SECRET=your_super_secret_key
JWT_EXPIRE=7d
OPENAI_API_KEY=sk-...
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your@gmail.com
EMAIL_PASS=your_app_password
CLIENT_URL=http://localhost:5173
NODE_ENV=development

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# PayPal
PAYPAL_CLIENT_ID=...
PAYPAL_CLIENT_SECRET=...
PAYPAL_MODE=sandbox
```

**Client** — copy `client/.env.example` to `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_APP_NAME=WriteAI
VITE_PAYPAL_CLIENT_ID=your_paypal_client_id
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

### 3. Seed the Database (optional)

```bash
cd server
node seed.js
# Creates admin user: admin@writeai.com / Admin@123456
# Creates 6 sample blog posts
```

### 4. Run the App

```bash
# From root — starts both frontend and backend
npm run dev

# Or separately:
npm run server    # Backend on :5000
npm run client    # Frontend on :5173
```

---

## 🌐 Pages & Routes

### Public Pages
| Route | Page |
|-------|------|
| `/` | Home (hero, features, demo, testimonials, FAQ, CTA) |
| `/about` | About (team, values, timeline) |
| `/features` | Features deep-dive + competitor comparison |
| `/pricing` | Pricing plans + payment modal |
| `/contact` | Contact form → MongoDB + email |
| `/blog` | Blog listing with search + filters |
| `/blog/:slug` | Blog post detail |
| `/signin` | JWT login |
| `/signup` | Register with email verification |
| `/forgot-password` | Send reset link |
| `/reset-password/:token` | Reset form |
| `/privacy-policy` | Full GDPR-compliant policy |
| `/terms-of-service` | Full ToS |
| `/cookie-policy` | Cookie details |
| `/refund-policy` | 7-day money-back policy |
| `/acceptable-use` | AI ethics + use rules |

### Dashboard (Protected)
| Route | Page |
|-------|------|
| `/dashboard` | Home — stats, quick generate, recent content |
| `/dashboard/generate` | AI Content Generator (GPT-4o) |
| `/dashboard/content` | My Content Library |
| `/dashboard/editor` | Blog Editor (rich text + SEO panel) |
| `/dashboard/templates` | 20+ Template Library |
| `/dashboard/billing` | Subscription + payment history |
| `/dashboard/settings` | Profile, password, notifications, API key, delete account |

---

## 💳 Payment Integration

### Stripe (Credit/Debit Card)
1. User clicks "Pay with Card" on Pricing or Billing page
2. Backend creates a Stripe Checkout Session
3. User is redirected to Stripe's hosted checkout
4. On success, Stripe redirects back → backend verifies session → upgrades user plan
5. Webhooks handle subscription cancellations

### PayPal
1. User clicks "Pay with PayPal" 
2. Backend creates a PayPal Order via REST API
3. User is redirected to PayPal approval URL
4. On return, frontend sends `orderId` to backend to capture payment
5. Backend verifies capture and upgrades user plan

---

## 🤖 AI Generation

**Content types:** Blog, Email, Ad Copy, Social Media, Product Description, SEO Content, Custom

**Parameters:**
- Topic / Prompt
- Keywords (comma-separated)
- Tone (professional, friendly, formal, conversational, persuasive, humorous, authoritative, empathetic)
- Length (short: 1 credit, medium: 2 credits, long: 4 credits)
- Language (25 supported)

---

## 📊 Credit System

| Plan     | Monthly Credits | Price         |
|----------|----------------|---------------|
| Free     | 10             | $0            |
| Pro      | 200            | $19/mo        |
| Business | 1,000          | $49/mo        |

Generation costs: Short = 1 credit · Medium = 2 credits · Long = 4 credits

---

## 🔒 Security Features

- JWT authentication with httpOnly cookies
- bcrypt password hashing (12 rounds)
- Rate limiting (auth: 10/15min, generation: 10/min)
- Helmet.js security headers
- CORS configured for specific origins
- Input validation (express-validator)
- Email verification flow
- Password reset with time-limited tokens

---

## 📧 Email Flows

- Welcome / Email Verification
- Password Reset
- Contact Form Confirmation
- Payment Success Receipt

---

## 🚀 Deployment

### Backend (Railway / Render / Heroku)
```bash
cd server && npm start
# Set all env vars in your hosting dashboard
```

### Frontend (Vercel / Netlify)
```bash
cd client && npm run build
# Deploy the dist/ folder
# Set VITE_API_URL to your production backend URL
```

### MongoDB
Use [MongoDB Atlas](https://cloud.mongodb.com) — free M0 tier works for development.

---

## 🛠 Development Notes

- Run `node seed.js` in `/server` to populate sample data
- Stripe webhooks: use `stripe listen --forward-to localhost:5000/api/payments/stripe/webhook` for local testing
- PayPal: use sandbox mode (set `PAYPAL_MODE=sandbox`) with sandbox credentials
- React Quill is loaded with try/catch for SSR safety
- All dashboard routes are protected by `ProtectedRoute` HOC

---

## 📄 License

MIT — free to use, modify, and distribute.

---

Built with ❤️ using WriteAI scaffold
