// routes/subscriptionRoutes.js
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');

router.get('/plans', (req, res) => {
  res.json({ success: true, data: {
    free: { name: 'Starter', price: { monthly: 0, annual: 0 }, credits: 10, features: ['10 AI generations/month', '5 templates', 'Basic support', '3 content types'] },
    pro: { name: 'Pro', price: { monthly: 19, annual: 182 }, credits: 200, features: ['200 AI generations/month', '150+ templates', 'Priority support', 'All content types', 'SEO optimizer', 'Blog editor', 'Multi-language (25 langs)', 'API access'] },
    business: { name: 'Business', price: { monthly: 49, annual: 470 }, credits: 1000, features: ['1000 AI generations/month', '150+ templates', '24/7 dedicated support', 'All content types', 'Team collaboration (5 seats)', 'Brand voice training', 'Custom integrations', 'Analytics dashboard', 'White-label options'] }
  }});
});

module.exports = router;
