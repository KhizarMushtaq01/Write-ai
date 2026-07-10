const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, lowercase: true },
  subject: { type: String, required: true },
  message: { type: String, required: true },
  isRead: { type: Boolean, default: false }
}, { timestamps: true });

const subscriptionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  plan: { type: String, enum: ['free', 'pro', 'business'], required: true },
  status: { type: String, enum: ['active', 'cancelled', 'expired', 'trial'], default: 'active' },
  paymentMethod: { type: String, enum: ['stripe', 'paypal', 'none'], default: 'none' },
  stripeCustomerId: { type: String },
  stripeSubscriptionId: { type: String },
  paypalSubscriptionId: { type: String },
  paypalOrderId: { type: String },
  amount: { type: Number, default: 0 },
  currency: { type: String, default: 'USD' },
  billingCycle: { type: String, enum: ['monthly', 'annual'], default: 'monthly' },
  startDate: { type: Date, default: Date.now },
  endDate: { type: Date },
  paymentHistory: [{
    date: { type: Date, default: Date.now },
    amount: Number,
    currency: { type: String, default: 'USD' },
    method: String,
    status: String,
    transactionId: String,
    description: String
  }]
}, { timestamps: true });

module.exports = {
  Contact: mongoose.model('Contact', contactSchema),
  Subscription: mongoose.model('Subscription', subscriptionSchema)
};
