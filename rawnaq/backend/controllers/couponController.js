const asyncHandler = require('express-async-handler');
const Coupon = require('../models/Coupon');

// ─── POST /api/coupons/validate ─── التحقق من كوبون ───────
const validateCoupon = asyncHandler(async (req, res) => {
  const { code, orderAmount } = req.body;

  if (!code) {
    res.status(400);
    throw new Error('كود الكوبون مطلوب');
  }

  const coupon = await Coupon.findOne({ code: code.toUpperCase() });
  if (!coupon) {
    res.status(404);
    throw new Error('كود الكوبون غير صحيح');
  }

  const validity = coupon.isValid(req.user._id, Number(orderAmount) || 0);
  if (!validity.valid) {
    res.status(400);
    throw new Error(validity.message);
  }

  const discountAmount = coupon.discountType === 'percentage'
    ? parseFloat((((Number(orderAmount) || 0) * coupon.discount) / 100).toFixed(2))
    : coupon.discount;

  res.json({
    valid: true,
    code:           coupon.code,
    discount:       coupon.discount,
    discountType:   coupon.discountType,
    discountAmount,
    minOrderAmount: coupon.minOrderAmount,
  });
});

// ─── GET /api/coupons ─── أدمن: كل الكوبونات ─────────────
const getCoupons = asyncHandler(async (req, res) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 });
  res.json(coupons);
});

// ─── GET /api/coupons/:id ─── أدمن: كوبون واحد ───────────
const getCouponById = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) {
    res.status(404);
    throw new Error('الكوبون غير موجود');
  }
  res.json(coupon);
});

// ─── POST /api/coupons ─── أدمن: إنشاء كوبون ─────────────
const createCoupon = asyncHandler(async (req, res) => {
  const { code, discount, discountType, minOrderAmount, maxUses, expireDate } = req.body;

  if (!code || !discount || !expireDate) {
    res.status(400);
    throw new Error('الكود ونسبة الخصم وتاريخ الانتهاء مطلوبون');
  }

  const exists = await Coupon.findOne({ code: code.toUpperCase() });
  if (exists) {
    res.status(400);
    throw new Error('هذا الكود مستخدم مسبقاً');
  }

  const coupon = await Coupon.create({
    code:           code.toUpperCase(),
    discount:       Number(discount),
    discountType:   discountType || 'percentage',
    minOrderAmount: Number(minOrderAmount) || 0,
    maxUses:        maxUses ? Number(maxUses) : null,
    expireDate:     new Date(expireDate),
  });

  res.status(201).json(coupon);
});

// ─── PUT /api/coupons/:id ─── أدمن: تحديث كوبون ──────────
const updateCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) {
    res.status(404);
    throw new Error('الكوبون غير موجود');
  }

  const fields = ['discount', 'discountType', 'minOrderAmount', 'maxUses', 'expireDate', 'isActive'];
  fields.forEach((field) => {
    if (typeof req.body[field] !== 'undefined') {
      if (field === 'expireDate') coupon[field] = new Date(req.body[field]);
      else if (field === 'isActive') coupon[field] = req.body[field] === 'true' || req.body[field] === true;
      else if (['discount', 'minOrderAmount', 'maxUses'].includes(field)) coupon[field] = Number(req.body[field]);
      else coupon[field] = req.body[field];
    }
  });

  const updated = await coupon.save();
  res.json(updated);
});

// ─── DELETE /api/coupons/:id ─── أدمن: حذف كوبون ─────────
const deleteCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) {
    res.status(404);
    throw new Error('الكوبون غير موجود');
  }
  await coupon.deleteOne();
  res.json({ message: 'تم حذف الكوبون بنجاح' });
});

module.exports = {
  validateCoupon,
  getCoupons,
  getCouponById,
  createCoupon,
  updateCoupon,
  deleteCoupon,
};