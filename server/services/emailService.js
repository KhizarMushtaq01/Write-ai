const nodemailer = require('nodemailer');

const createTransporter = () => nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false,
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
});

const emailTemplates = {
  verify: (name, url) => ({
    subject: 'Verify your WriteAI account',
    html: `<div style="font-family:sans-serif;max-width:600px;margin:auto;padding:24px">
      <h1 style="color:#6366F1">Welcome to WriteAI, ${name}! 🚀</h1>
      <p>Thanks for signing up. Please verify your email address to get started.</p>
      <a href="${url}" style="background:#6366F1;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;display:inline-block;margin:16px 0">Verify Email</a>
      <p style="color:#888;font-size:13px">Link expires in 24 hours. If you didn't sign up, ignore this email.</p>
    </div>`
  }),
  resetPassword: (name, url) => ({
    subject: 'Reset your WriteAI password',
    html: `<div style="font-family:sans-serif;max-width:600px;margin:auto;padding:24px">
      <h1 style="color:#6366F1">Password Reset</h1>
      <p>Hi ${name}, click below to reset your password:</p>
      <a href="${url}" style="background:#6366F1;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;display:inline-block;margin:16px 0">Reset Password</a>
      <p style="color:#888;font-size:13px">Link expires in 1 hour. Ignore if you didn't request this.</p>
    </div>`
  }),
  contactConfirm: (name) => ({
    subject: 'We received your message — WriteAI Support',
    html: `<div style="font-family:sans-serif;max-width:600px;margin:auto;padding:24px">
      <h1 style="color:#6366F1">Thanks for reaching out, ${name}!</h1>
      <p>Our support team will get back to you within 24 hours.</p>
      <p>In the meantime, check out our <a href="${process.env.CLIENT_URL}/blog" style="color:#6366F1">blog</a> for helpful tips.</p>
    </div>`
  }),
  paymentSuccess: (name, plan, amount) => ({
    subject: `Payment confirmed — WriteAI ${plan} Plan`,
    html: `<div style="font-family:sans-serif;max-width:600px;margin:auto;padding:24px">
      <h1 style="color:#10B981">Payment Successful! 🎉</h1>
      <p>Hi ${name}, your <strong>${plan}</strong> plan is now active.</p>
      <p>Amount charged: <strong>$${amount}</strong></p>
      <a href="${process.env.CLIENT_URL}/dashboard" style="background:#6366F1;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;display:inline-block;margin:16px 0">Go to Dashboard</a>
    </div>`
  })
};

const sendEmail = async ({ to, templateName, templateData }) => {
  try {
    const transporter = createTransporter();
    const template = emailTemplates[templateName]?.(...templateData);
    if (!template) throw new Error(`Email template '${templateName}' not found`);
    await transporter.sendMail({
      from: `"WriteAI" <${process.env.EMAIL_USER}>`,
      to,
      subject: template.subject,
      html: template.html
    });
    return true;
  } catch (err) {
    console.error('Email send error:', err.message);
    return false;
  }
};

module.exports = { sendEmail };
