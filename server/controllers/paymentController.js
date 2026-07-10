const { createStripeCheckoutSession, verifyStripeSession, constructStripeEvent, createPayPalOrder, capturePayPalOrder, PLAN_PRICES } = require('../services/paymentService');
const { Subscription } = require('../models/ContactSubscription');
const User = require('../models/User');
const apiResponse = require('../utils/apiResponse');
const { sendEmail } = require('../services/emailService');

const CREDITS_BY_PLAN = { free: 10, pro: 200, business: 1000 };

// ───── STRIPE ─────
const createStripeSession = async (req, res) => {
  try {
    const { plan, billingCycle } = req.body;
    if (!['pro', 'business'].includes(plan)) return apiResponse.error(res, 'Invalid plan', 400);
    const session = await createStripeCheckoutSession({
      plan, billingCycle: billingCycle || 'monthly',
      userId: req.user._id.toString(),
      userEmail: req.user.email,
      successUrl: `${process.env.CLIENT_URL}/dashboard/billing`,
      cancelUrl: `${process.env.CLIENT_URL}/pricing`
    });
    return apiResponse.success(res, session, 'Stripe session created');
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const stripeSuccess = async (req, res) => {
  try {
    const { session_id } = req.query;
    const session = await verifyStripeSession(session_id);
    if (session.payment_status !== 'paid') return apiResponse.error(res, 'Payment not completed', 400);
    const { userId, plan, billingCycle } = session.metadata;
    const amount = PLAN_PRICES[plan]?.[billingCycle] || 0;
    await User.findByIdAndUpdate(userId, { plan, credits: CREDITS_BY_PLAN[plan] });
    const sub = await Subscription.findOneAndUpdate({ userId }, {
      userId, plan, status: 'active', paymentMethod: 'stripe',
      stripeCustomerId: session.customer, amount, billingCycle,
      startDate: new Date(), endDate: new Date(Date.now() + (billingCycle === 'annual' ? 365 : 30) * 86400000),
      $push: { paymentHistory: { amount, method: 'stripe', status: 'paid', transactionId: session.id, description: `${plan} plan - ${billingCycle}` } }
    }, { upsert: true, new: true });
    const user = await User.findById(userId);
    await sendEmail({ to: user.email, templateName: 'paymentSuccess', templateData: [user.name, plan, amount] });
    return apiResponse.success(res, { plan, credits: CREDITS_BY_PLAN[plan] }, 'Payment successful');
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const stripeWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  try {
    const event = constructStripeEvent(req.body, sig);
    if (event.type === 'customer.subscription.deleted') {
      const sub = event.data.object;
      await Subscription.findOneAndUpdate({ stripeSubscriptionId: sub.id }, { status: 'cancelled' });
      const user = await User.findOne({ stripeCustomerId: sub.customer });
      if (user) { user.plan = 'free'; user.credits = 10; await user.save(); }
    }
    res.json({ received: true });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

// ───── PAYPAL ─────
const createPaypalOrder = async (req, res) => {
  try {
    const { plan, billingCycle } = req.body;
    if (!['pro', 'business'].includes(plan)) return apiResponse.error(res, 'Invalid plan', 400);
    const order = await createPayPalOrder({ plan, billingCycle: billingCycle || 'monthly' });
    // Store pending intent
    await Subscription.findOneAndUpdate({ userId: req.user._id },
      { userId: req.user._id, plan, billingCycle, paypalOrderId: order.orderId, status: 'trial', paymentMethod: 'paypal' },
      { upsert: true, new: true });
    return apiResponse.success(res, order, 'PayPal order created');
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const capturePaypal = async (req, res) => {
  try {
    const { orderId } = req.body;
    const capture = await capturePayPalOrder(orderId);
    if (capture.status !== 'COMPLETED') return apiResponse.error(res, 'PayPal payment not completed', 400);
    const sub = await Subscription.findOne({ userId: req.user._id, paypalOrderId: orderId });
    const plan = sub?.plan || 'pro';
    const billingCycle = sub?.billingCycle || 'monthly';
    const amount = PLAN_PRICES[plan]?.[billingCycle] || 0;
    await User.findByIdAndUpdate(req.user._id, { plan, credits: CREDITS_BY_PLAN[plan] });
    await Subscription.findOneAndUpdate({ userId: req.user._id, paypalOrderId: orderId }, {
      status: 'active', amount,
      startDate: new Date(), endDate: new Date(Date.now() + (billingCycle === 'annual' ? 365 : 30) * 86400000),
      $push: { paymentHistory: { amount, method: 'paypal', status: 'paid', transactionId: capture.id, description: `${plan} plan - ${billingCycle}` } }
    }, { new: true });
    const user = await User.findById(req.user._id);
    await sendEmail({ to: user.email, templateName: 'paymentSuccess', templateData: [user.name, plan, amount] });
    return apiResponse.success(res, { plan, credits: CREDITS_BY_PLAN[plan] }, 'PayPal payment captured successfully');
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const getSubscription = async (req, res) => {
  try {
    const sub = await Subscription.findOne({ userId: req.user._id }).sort({ createdAt: -1 });
    return apiResponse.success(res, sub);
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const cancelSubscription = async (req, res) => {
  try {
    await Subscription.findOneAndUpdate({ userId: req.user._id, status: 'active' }, { status: 'cancelled' });
    await User.findByIdAndUpdate(req.user._id, { plan: 'free', credits: 10 });
    return apiResponse.success(res, null, 'Subscription cancelled. You have been moved to the free plan.');
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

module.exports = { createStripeSession, stripeSuccess, stripeWebhook, createPaypalOrder, capturePaypal, getSubscription, cancelSubscription };
