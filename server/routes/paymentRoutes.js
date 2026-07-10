const express = require('express');
const router = express.Router();
const { createStripeSession, stripeSuccess, stripeWebhook, createPaypalOrder, capturePaypal, getSubscription, cancelSubscription } = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');

// Stripe webhook needs raw body
router.post('/stripe/webhook', express.raw({ type: 'application/json' }), stripeWebhook);

router.use(protect);
// Stripe
router.post('/stripe/create-session', createStripeSession);
router.get('/stripe/success', stripeSuccess);
// PayPal
router.post('/paypal/create-order', createPaypalOrder);
router.post('/paypal/capture', capturePaypal);
// General
router.get('/subscription', getSubscription);
router.post('/cancel', cancelSubscription);

module.exports = router;
