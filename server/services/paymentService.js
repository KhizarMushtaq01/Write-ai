const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const axios = require('axios');

// ======================== STRIPE ========================
const STRIPE_PRICE_IDS = {
  pro_monthly: 'price_pro_monthly_id',
  pro_annual: 'price_pro_annual_id',
  business_monthly: 'price_business_monthly_id',
  business_annual: 'price_business_annual_id'
};

const PLAN_PRICES = {
  pro: { monthly: 19, annual: 182 },
  business: { monthly: 49, annual: 470 }
};

const createStripeCheckoutSession = async ({ plan, billingCycle, userId, userEmail, successUrl, cancelUrl }) => {
  const priceKey = `${plan}_${billingCycle}`;
  const customer = await stripe.customers.create({ email: userEmail, metadata: { userId } });

  const session = await stripe.checkout.sessions.create({
    customer: customer.id,
    payment_method_types: ['card'],
    line_items: [{
      price_data: {
        currency: 'usd',
        product_data: {
          name: `WriteAI ${plan.charAt(0).toUpperCase() + plan.slice(1)} Plan`,
          description: `${billingCycle === 'annual' ? 'Annual' : 'Monthly'} subscription`
        },
        unit_amount: Math.round(PLAN_PRICES[plan][billingCycle] * 100),
        recurring: { interval: billingCycle === 'annual' ? 'year' : 'month' }
      },
      quantity: 1
    }],
    mode: 'subscription',
    success_url: `${successUrl}?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: cancelUrl,
    metadata: { userId, plan, billingCycle }
  });

  return { sessionId: session.id, url: session.url, customerId: customer.id };
};

const verifyStripeSession = async (sessionId) => {
  const session = await stripe.checkout.sessions.retrieve(sessionId);
  return session;
};

const constructStripeEvent = (payload, sig) => {
  return stripe.webhooks.constructEvent(payload, sig, process.env.STRIPE_WEBHOOK_SECRET);
};

// ======================== PAYPAL ========================
const getPayPalAccessToken = async () => {
  const base = process.env.PAYPAL_MODE === 'live' ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com';
  const res = await axios.post(`${base}/v1/oauth2/token`, 'grant_type=client_credentials', {
    auth: { username: process.env.PAYPAL_CLIENT_ID, password: process.env.PAYPAL_CLIENT_SECRET },
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
  });
  return { token: res.data.access_token, base };
};

const createPayPalOrder = async ({ plan, billingCycle }) => {
  const { token, base } = await getPayPalAccessToken();
  const amount = PLAN_PRICES[plan]?.[billingCycle] || 19;

  const res = await axios.post(`${base}/v2/checkout/orders`, {
    intent: 'CAPTURE',
    purchase_units: [{
      amount: { currency_code: 'USD', value: amount.toString() },
      description: `WriteAI ${plan} Plan - ${billingCycle}`
    }],
    application_context: {
      brand_name: 'WriteAI',
      return_url: `${process.env.CLIENT_URL}/dashboard/billing?paypal=success`,
      cancel_url: `${process.env.CLIENT_URL}/pricing?paypal=cancel`
    }
  }, { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } });

  const approveLink = res.data.links.find(l => l.rel === 'approve')?.href;
  return { orderId: res.data.id, approveUrl: approveLink };
};

const capturePayPalOrder = async (orderId) => {
  const { token, base } = await getPayPalAccessToken();
  const res = await axios.post(`${base}/v2/checkout/orders/${orderId}/capture`, {}, {
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
  });
  return res.data;
};

module.exports = { createStripeCheckoutSession, verifyStripeSession, constructStripeEvent, createPayPalOrder, capturePayPalOrder, PLAN_PRICES };
