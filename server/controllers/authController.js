const crypto = require('crypto');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const apiResponse = require('../utils/apiResponse');
const { sendEmail } = require('../services/emailService');

const CREDITS_BY_PLAN = { free: 10, pro: 200, business: 1000 };

const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (await User.findOne({ email })) return apiResponse.error(res, 'Email already registered', 400);
    const verifyToken = crypto.randomBytes(32).toString('hex');
    const user = await User.create({
      name, email, password, verifyToken,
      verifyTokenExpiry: Date.now() + 24 * 60 * 60 * 1000
    });
    const verifyUrl = `${process.env.CLIENT_URL}/verify-email/${verifyToken}`;
    await sendEmail({ to: email, templateName: 'verify', templateData: [name, verifyUrl] });
    const token = generateToken(user._id);
    return apiResponse.success(res, { token, user: { id: user._id, name: user.name, email: user.email, plan: user.plan, credits: user.credits, isVerified: user.isVerified } }, 'Registered successfully. Please verify your email.', 201);
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password))) return apiResponse.error(res, 'Invalid email or password', 401);
    user.lastActiveDate = Date.now();
    await user.save();
    const token = generateToken(user._id);
    res.cookie('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', maxAge: 7 * 24 * 60 * 60 * 1000 });
    return apiResponse.success(res, { token, user: { id: user._id, name: user.name, email: user.email, plan: user.plan, credits: user.credits, role: user.role, isVerified: user.isVerified, avatar: user.avatar } }, 'Login successful');
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const logout = (req, res) => {
  res.clearCookie('token');
  return apiResponse.success(res, null, 'Logged out successfully');
};

const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    return apiResponse.success(res, user);
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const verifyEmail = async (req, res) => {
  try {
    const user = await User.findOne({ verifyToken: req.params.token }).select('+verifyToken +verifyTokenExpiry');
    if (!user || user.verifyTokenExpiry < Date.now()) return apiResponse.error(res, 'Invalid or expired verification link', 400);
    user.isVerified = true;
    user.verifyToken = undefined;
    user.verifyTokenExpiry = undefined;
    await user.save();
    return apiResponse.success(res, null, 'Email verified successfully');
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const forgotPassword = async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) return apiResponse.success(res, null, 'If that email exists, a reset link has been sent');
    const resetToken = crypto.randomBytes(32).toString('hex');
    user.resetToken = resetToken;
    user.resetTokenExpiry = Date.now() + 60 * 60 * 1000;
    await user.save();
    const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;
    await sendEmail({ to: user.email, templateName: 'resetPassword', templateData: [user.name, resetUrl] });
    return apiResponse.success(res, null, 'Password reset email sent');
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const resetPassword = async (req, res) => {
  try {
    const user = await User.findOne({ resetToken: req.params.token }).select('+resetToken +resetTokenExpiry');
    if (!user || user.resetTokenExpiry < Date.now()) return apiResponse.error(res, 'Invalid or expired reset link', 400);
    user.password = req.body.password;
    user.resetToken = undefined;
    user.resetTokenExpiry = undefined;
    await user.save();
    const token = generateToken(user._id);
    return apiResponse.success(res, { token }, 'Password reset successful');
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

module.exports = { register, login, logout, getMe, verifyEmail, forgotPassword, resetPassword };
