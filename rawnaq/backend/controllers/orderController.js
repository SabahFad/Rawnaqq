const asyncHandler = require('express-async-handler');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const User = require('../models/User');
const { sendEmail, buildOrderConfirmationEmail } = require('../utils/sendEmail');

// ─── POST /api/orders ─── إنشاء طلب جديد ─────────────────
const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod, couponCode, notes } = req.body;

  if (!items || items.length === 0) {
    res.status(400);
    throw new Error('لا توجد منتجات في الطلب');
  }

  if (!shippingAddress || !shippingAddress.name || !shippingAddress.phone ||
      !shippingAddress.city || !shippingAddress.street) {
    res.status(400);
    throw new Error('بيانات عنوان الشحن غير مكتملة');
  }

  // التحقق من المنتجات والمخزون
  const orderItems = [];
  let subtotal = 0;

  for (const item of items) {
    const product = await Product.findById(item.product);
    if (!product || !product.isActive) {
      res.status(404);
      throw new Error(`المنتج غير موجود: ${item.product}`);
    }
    if (product.stock < item.quantity) {
      res.status(400);
      throw new Error(`المخزون غير كافٍ للمنتج: ${product.name}`);
    }

    const unitPrice = product.discountPrice > 0 ? product.discountPrice : product.price;

    orderItems.push({
      product: product._id,
      name:    product.name,
      image:   product.images[0] || '',
      price:   unitPrice,
      quantity: item.quantity,
    });

    subtotal += unitPrice * item.quantity;

    // تخفيض المخزون
    product.stock -= item.quantity;
    await product.save();
  }

  // تطبيق الكوبون
  let couponDiscount = 0;
  let couponId = null;

  if (couponCode) {
    const coupon = await Coupon.findOne({ code: couponCode.toUpperCase() });
    if (!coupon) {
      res.status(404);
      throw new Error('كود الكوبون غير صحيح');
    }

    const validity = coupon.isValid(req.user._id, subtotal);
    if (!validity.valid) {
      res.status(400);
      throw new Error(validity.message);
    }

    couponDiscount = coupon.discountType === 'percentage'
      ? parseFloat(((subtotal * coupon.discount) / 100).toFixed(2))
      : Math.min(coupon.discount, subtotal);

    coupon.usedCount += 1;
    coupon.usedBy.push(req.user._id);
    await coupon.save();

    couponId = coupon._id;
  }

  const shippingPrice = subtotal >= 200 ? 0 : 15; // شحن مجاني فوق 200 ₪
  const totalPrice = parseFloat((subtotal - couponDiscount + shippingPrice).toFixed(2));

  const order = await Order.create({
    user: req.user._id,
    items: orderItems,
    shippingAddress,
    paymentMethod: paymentMethod || 'cash',
    coupon: couponId,
    couponDiscount,
    subtotal,
    shippingPrice,
    totalPrice,
    notes: notes || '',
  });

  // إرسال إيميل تأكيد الطلب — بدون انتظار (لا يوقف الرد للمستخدم لو تأخر/فشل الإرسال)
  sendEmail({
    to: req.user.email,
    subject: '🌸 تم استلام طلبك - Rawnaq',
    html: buildOrderConfirmationEmail(order),
  }).catch(() => {});

  res.status(201).json(order);
});

// ─── GET /api/orders/my ─── طلبات المستخدم الحالي ─────────
const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .populate('items.product', 'name images');
  res.json(orders);
});

// ─── GET /api/orders/:id ─── تفاصيل طلب واحد ─────────────
const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('user', 'name email phone')
    .populate('items.product', 'name images')
    .populate('coupon', 'code discount discountType');

  if (!order) {
    res.status(404);
    throw new Error('الطلب غير موجود');
  }

  // المستخدم يرى طلباته فقط، الأدمن يرى الكل
  if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('غير مصرح لك برؤية هذا الطلب');
  }

  res.json(order);
});

// ─── GET /api/orders ─── أدمن: كل الطلبات ────────────────
const getAllOrders = asyncHandler(async (req, res) => {
  const page   = Number(req.query.page)  || 1;
  const limit  = Number(req.query.limit) || 20;
  const skip   = (page - 1) * limit;

  const filter = {};
  if (req.query.status) filter.status = req.query.status;

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Order.countDocuments(filter),
  ]);

  res.json({ orders, page, pages: Math.ceil(total / limit), total });
});

// ─── PUT /api/orders/:id/status ─── أدمن: تحديث الحالة ───
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const validStatuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

  if (!validStatuses.includes(status)) {
    res.status(400);
    throw new Error('حالة الطلب غير صحيحة');
  }

  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('الطلب غير موجود');
  }

  // إرجاع المخزون عند الإلغاء
  if (status === 'cancelled' && order.status !== 'cancelled') {
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity },
      });
    }
  }

  order.status = status;
  if (status === 'delivered') {
    order.isPaid      = true;
    order.paidAt       = new Date();
    order.deliveredAt = new Date();
  }

  const updated = await order.save();
  res.json(updated);
});

// ─── DELETE /api/orders/:id ─── أدمن: حذف طلب ────────────
const deleteOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('الطلب غير موجود');
  }
  await order.deleteOne();
  res.json({ message: 'تم حذف الطلب بنجاح' });
});

// ─── GET /api/orders/admin/stats ─── أدمن: إحصائيات موسّعة (المرحلة 4.3) ───
// يرجع: إجمالي الطلبات/الإيرادات، عدد المنتجات والمستخدمين، توزيع الحالات،
// أكثر 5 منتجات مبيعاً، وإيرادات آخر 7 أيام (لرسم بياني) + إيرادات آخر 30 يوم.
const getOrderStats = asyncHandler(async (req, res) => {
  const sevenDaysAgo  = new Date(Date.now() - 7  * 24 * 60 * 60 * 1000);
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [
    totalOrders,
    totalRevenueAgg,
    statusCounts,
    totalProducts,
    totalUsers,
    topProductsAgg,
    revenueLast7DaysAgg,
    revenueLast30DaysAgg,
  ] = await Promise.all([
    Order.countDocuments(),

    Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } },
    ]),

    Order.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),

    Product.countDocuments(),

    User.countDocuments({ role: 'user' }),

    // ─── أكثر 5 منتجات مبيعاً (حسب الكمية) ───
    Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.product',
          name: { $first: '$items.name' },
          image: { $first: '$items.image' },
          totalSold: { $sum: '$items.quantity' },
          revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
        },
      },
      { $sort: { totalSold: -1 } },
      { $limit: 5 },
    ]),

    // ─── إيرادات وعدد طلبات كل يوم بآخر 7 أيام (لرسم بياني) ───
    Order.aggregate([
      { $match: { status: { $ne: 'cancelled' }, createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$totalPrice' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),

    Order.aggregate([
      { $match: { status: { $ne: 'cancelled' }, createdAt: { $gte: thirtyDaysAgo } } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } },
    ]),
  ]);

  // ─── تعبئة الأيام الناقصة بآخر 7 أيام بصفر، حتى يظهر الرسم البياني كامل ───
  const revenueMap = revenueLast7DaysAgg.reduce((acc, d) => {
    acc[d._id] = { revenue: d.revenue, orders: d.orders };
    return acc;
  }, {});

  const revenueByDay = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
    const key = d.toISOString().slice(0, 10); // YYYY-MM-DD
    revenueByDay.push({
      date: key,
      revenue: revenueMap[key]?.revenue || 0,
      orders: revenueMap[key]?.orders || 0,
    });
  }

  res.json({
    totalOrders,
    totalRevenue: totalRevenueAgg[0]?.total || 0,
    totalProducts,
    totalUsers,
    revenueLast30Days: revenueLast30DaysAgg[0]?.total || 0,
    statusCounts: statusCounts.reduce((acc, s) => {
      acc[s._id] = s.count;
      return acc;
    }, {}),
    topProducts: topProductsAgg.map((p) => ({
      productId: p._id,
      name: p.name,
      image: p.image,
      totalSold: p.totalSold,
      revenue: p.revenue,
    })),
    revenueByDay,
  });
});

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  deleteOrder,
  getOrderStats,
};