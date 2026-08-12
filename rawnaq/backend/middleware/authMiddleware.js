const jwt = require('jsonwebtoken');
const asyncHandler = require('express-async-handler');
const User = require('../models/User');

// ─── حماية المسارات: يتحقق من الـ JWT ──────────────────────
const protect = asyncHandler(async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    res.status(401);
    throw new Error('غير مصرح لك، لا يوجد token');
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');

    if (!req.user) {
      res.status(401);
      throw new Error('المستخدم غير موجود');
    }

    if (!req.user.isActive) {
      res.status(403);
      throw new Error('تم تعطيل حسابك');
    }

    next();
  } catch (error) {
    res.status(401);
    throw new Error('token غير صالح أو منتهي الصلاحية');
  }
});

// ─── التحقق من صلاحية الأدمن ────────────────────────────────
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403);
    throw new Error('هذا المسار للمديرين فقط');
  }
};

module.exports = { protect, adminOnly };