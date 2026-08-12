const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

// تحميل متغيرات البيئة
dotenv.config();

// الاتصال بقاعدة البيانات
connectDB();

const app = express();

// ─── Middleware ───────────────────────────────────────
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));

// ─── Stripe Webhook ────────────────────────────────────
// لازم يُسجَّل هنا (قبل express.json()) لأن Stripe يتطلب الـ body
// الخام (raw buffer) غير المُحلَّل للتحقق من صحة التوقيع stripe-signature.
// لو رُبط بعد express.json()، بيوصل الـ body متحلل كـ object وبيفشل
// التحقق دايماً.
app.post(
  '/api/payments/webhook',
  express.raw({ type: 'application/json' }),
  require('./controllers/paymentController').stripeWebhook
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// منع هجمات NoSQL Injection عبر تنظيف أي مفاتيح تبدأ بـ $ أو تحتوي .
// من body و params و query (يعمل بأمان مع Express 4 المستخدم بالمشروع)
app.use(mongoSanitize({
  replaceWith: '_',
  onSanitize: ({ req, key }) => {
    console.warn(`⚠️ تم رصد ومنع محاولة NoSQL Injection محتملة بالحقل: ${key}`);
  },
}));

// مجلد الصور الثابت
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ─── Routes ──────────────────────────────────────────
app.use('/api/auth',       require('./routes/authRoutes'));
app.use('/api/products',   require('./routes/productRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/orders',     require('./routes/orderRoutes'));
app.use('/api/coupons',    require('./routes/couponRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/contact',    require('./routes/contactRoutes'));
app.use('/api/payments',   require('./routes/paymentRoutes'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: '🌸 Rawnaq API is running' });
});

// ─── Error Middleware ─────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ─── Start Server ─────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🌸 Rawnaq Server running in ${process.env.NODE_ENV} mode on port ${PORT}\n`);
});