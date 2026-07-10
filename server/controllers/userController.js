const User = require('../models/User');
const Content = require('../models/Content');
const apiResponse = require('../utils/apiResponse');

const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    return apiResponse.success(res, user);
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const updateProfile = async (req, res) => {
  try {
    const allowed = ['name', 'avatar', 'notificationPrefs'];
    const updates = {};
    allowed.forEach(key => { if (req.body[key] !== undefined) updates[key] = req.body[key]; });
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
    return apiResponse.success(res, user, 'Profile updated');
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.matchPassword(currentPassword))) return apiResponse.error(res, 'Current password is incorrect', 400);
    user.password = newPassword;
    await user.save();
    return apiResponse.success(res, null, 'Password changed successfully');
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const deleteAccount = async (req, res) => {
  try {
    await Content.deleteMany({ userId: req.user._id });
    await User.findByIdAndDelete(req.user._id);
    res.clearCookie('token');
    return apiResponse.success(res, null, 'Account deleted successfully');
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const getDashboardStats = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const recentContent = await Content.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(5);
    return apiResponse.success(res, {
      wordsGenerated: user.wordsGenerated,
      documentsCreated: user.documentsCreated,
      credits: user.credits,
      streak: user.streak,
      plan: user.plan,
      recentContent
    });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

module.exports = { getProfile, updateProfile, changePassword, deleteAccount, getDashboardStats };
