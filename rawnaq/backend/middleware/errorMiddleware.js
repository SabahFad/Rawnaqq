// ─── 404 Not Found ──────────────────────────────────────────
const notFound = (req, res, next) => {
  const error = new Error(`المسار غير موجود: ${req.originalUrl}`);
  res.status(404);
  next(error);
};

// ─── معالج الأخطاء العام ─────────────────────────────────────
const errorHandler = (err, req, res, next) => {
  // أحياناً Express يُرسل 200 مع خطأ، نصحح ذلك
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;

  // خطأ Mongoose - معرف غير صالح
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'معرف غير صالح',
    });
  }

  // خطأ Mongoose - قيمة مكررة (unique)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(400).json({
      success: false,
      message: `هذا ${field} مستخدم من قبل`,
    });
  }

  // خطأ Mongoose - validation
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: messages.join(', '),
    });
  }

  res.status(statusCode).json({
    success: false,
    message: err.message || 'خطأ في الخادم',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = { notFound, errorHandler };