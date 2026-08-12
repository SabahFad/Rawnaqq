const rateLimit = require('express-rate-limit');

// ─── محدد محاولات لمسارات المصادقة الحساسة ─────────────────
// يمنع هجمات Brute Force على تسجيل الدخول / التسجيل / استرجاع كلمة المرور
// 5 محاولات كحد أقصى كل 15 دقيقة لكل IP
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 دقيقة
  max: 5,
  standardHeaders: true, // يرجع معلومات الحد بـ headers الرد (RateLimit-*)
  legacyHeaders: false,
  message: {
    success: false,
    message: 'محاولات كثيرة جداً من هذا العنوان، الرجاء المحاولة مرة أخرى بعد 15 دقيقة',
  },
  handler: (req, res, next, options) => {
    res.status(options.statusCode).json(options.message);
  },
});

module.exports = { authLimiter };