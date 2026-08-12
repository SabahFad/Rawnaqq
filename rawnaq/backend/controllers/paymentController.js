const asyncHandler = require('express-async-handler');
const Stripe = require('stripe');
const Order = require('../models/Order');

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// ─── POST /api/payments/create-checkout-session ─── إنشاء جلسة دفع ──
// @access  Private
// الفكرة: الطلب يُنشأ أولاً (عبر POST /api/orders بنفس المنطق الحالي،
// بما فيه تخفيض المخزون فوراً - تماماً متل الدفع النقدي)، وبعدين
// الفرونت يستدعي هذا الـ endpoint بمعرّف الطلب عشان يفتح صفحة دفع Stripe.
const createCheckoutSession = asyncHandler(async (req, res) => {
  const { orderId } = req.body;

  if (!orderId) {
    res.status(400);
    throw new Error('معرّف الطلب مطلوب');
  }

  const order = await Order.findById(orderId);
  if (!order) {
    res.status(404);
    throw new Error('الطلب غير موجود');
  }

  // التأكد إن الطلب يخص المستخدم الحالي فقط
  if (order.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('غير مصرح لك بدفع هذا الطلب');
  }

  if (order.isPaid) {
    res.status(400);
    throw new Error('هذا الطلب مدفوع مسبقاً');
  }

  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';

  // ─── سطر واحد بقيمة الإجمالي الكامل للطلب ───────────────────
  // (بدل تفصيل كل منتج بسطر منفصل) لتفادي أي فرق تقريب بين مجموع
  // الأسعار المفصّلة وبين totalPrice المحسوب مسبقاً (شامل الخصم والشحن)
  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    payment_method_types: ['card'],
    line_items: [
      {
        price_data: {
          currency: 'ils',
          product_data: {
            name: `طلب Rawnaq #${order._id.toString().slice(-6).toUpperCase()}`,
            description: `${order.items.length} منتج/منتجات`,
          },
          unit_amount: Math.round(order.totalPrice * 100), // Stripe يتوقع القيمة بأصغر وحدة عملة
        },
        quantity: 1,
      },
    ],
    customer_email: req.user.email,
    success_url: `${frontendUrl}/payment/success?orderId=${order._id}`,
    cancel_url: `${frontendUrl}/payment/cancel?orderId=${order._id}`,
    metadata: {
      orderId: order._id.toString(),
    },
  });

  order.stripeSessionId = session.id;
  await order.save();

  res.json({ url: session.url });
});

// ─── POST /api/payments/webhook ─── استقبال أحداث Stripe ────────────
// @access  Public (لكن محمي بالتحقق من توقيع Stripe نفسه)
// ملاحظة: هذا الراوت مسجّل بـ server.js بـ express.raw() قبل express.json()
// لأن Stripe يتطلب الـ body الخام (raw) للتحقق من صحة التوقيع
const stripeWebhook = asyncHandler(async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error('⚠️ فشل التحقق من توقيع Stripe Webhook:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const orderId = session.metadata?.orderId;

    if (orderId) {
      const order = await Order.findById(orderId);
      if (order && !order.isPaid) {
        order.isPaid = true;
        order.paidAt = new Date();
        if (order.status === 'pending') order.status = 'confirmed';
        await order.save();
        console.log(`✅ تم تأكيد الدفع للطلب ${orderId} عبر Stripe`);
      }
    }
  }

  res.json({ received: true });
});

module.exports = { createCheckoutSession, stripeWebhook };