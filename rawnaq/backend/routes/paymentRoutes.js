const express = require('express');
const router = express.Router();
const { createCheckoutSession } = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');

// ملاحظة: راوت الـ webhook (POST /api/payments/webhook) غير موجود هنا
// عن قصد — مسجّل مباشرة بـ server.js قبل express.json() لأنه يحتاج
// الـ body الخام (raw) للتحقق من توقيع Stripe
router.post('/create-checkout-session', protect, createCheckoutSession);

module.exports = router;