const jwt = require('jsonwebtoken');
const User = require('../models/User');
const apiResponse = require('../utils/apiResponse');

const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies?.token) {
    token = req.cookies.token;
  }
  if (!token) return apiResponse.error(res, 'Not authorized, no token', 401);
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) return apiResponse.error(res, 'User not found', 401);
    next();
  } catch (err) {
    return apiResponse.error(res, 'Token invalid or expired', 401);
  }
};

const adminOnly = (req, res, next) => {
  if (req.user?.role !== 'admin') return apiResponse.error(res, 'Admin access required', 403);
  next();
};

module.exports = { protect, adminOnly };
