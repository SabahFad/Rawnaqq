const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const Product = require('../models/Product');

// ─── @desc    جلب قائمة أمنيات المستخدم الحالي (مع بيانات المنتجات)
// ─── @route   GET /api/auth/wishlist
// ─── @access  Private
const getWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: 'wishlist',
    populate: { path: 'category', select: 'name' },
  });

  res.json({
    success: true,
    count: user.wishlist.length,
    data: user.wishlist,
  });
});

// ─── @desc    تبديل حالة منتج بقائمة الأمنيات (إضافة إن لم يكن موجوداً، إزالة إن كان موجوداً)
// ─── @route   POST /api/auth/wishlist/:productId
// ─── @access  Private
const toggleWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.params;

  const product = await Product.findById(productId);
  if (!product) {
    res.status(404);
    throw new Error('المنتج غير موجود');
  }

  const user = await User.findById(req.user._id);

  const index = user.wishlist.findIndex(
    (id) => id.toString() === productId
  );

  let added;
  if (index > -1) {
    // موجود مسبقاً → إزالة
    user.wishlist.splice(index, 1);
    added = false;
  } else {
    // غير موجود → إضافة
    user.wishlist.push(productId);
    added = true;
  }

  await user.save();

  res.json({
    success: true,
    added,
    message: added
      ? 'تمت الإضافة إلى قائمة الأمنيات 🌸'
      : 'تمت الإزالة من قائمة الأمنيات',
    wishlistCount: user.wishlist.length,
  });
});

module.exports = { getWishlist, toggleWishlist };