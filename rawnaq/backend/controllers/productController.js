const asyncHandler = require('express-async-handler');
const Product = require('../models/Product');
const { deleteFiles } = require('../utils/deleteFile');

// ─── helpers ──────────────────────────────────────────────
const buildProductQuery = (query) => {
  const filter = { isActive: true };

  if (query.category)  filter.category = query.category;
  if (query.brand)     filter.brand = new RegExp(query.brand, 'i');
  if (query.search)    filter.name  = new RegExp(query.search, 'i');
  if (query.featured === 'true')   filter.isFeatured   = true;
  if (query.newArrival === 'true') filter.isNewArrival = true;

  if (query.minPrice || query.maxPrice) {
    filter.price = {};
    if (query.minPrice) filter.price.$gte = Number(query.minPrice);
    if (query.maxPrice) filter.price.$lte = Number(query.maxPrice);
  }

  return filter;
};

const getSortOption = (sort) => {
  switch (sort) {
    case 'price_asc':   return { price: 1 };
    case 'price_desc':  return { price: -1 };
    case 'rating':      return { rating: -1 };
    case 'newest':      return { createdAt: -1 };
    default:            return { createdAt: -1 };
  }
};

// ─── GET /api/products ─── جلب المنتجات مع فلتر وتصفح ────
const getProducts = asyncHandler(async (req, res) => {
  const page     = Number(req.query.page)  || 1;
  const limit    = Number(req.query.limit) || 12;
  const skip     = (page - 1) * limit;

  const filter   = buildProductQuery(req.query);
  const sortOpt  = getSortOption(req.query.sort);

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name slug')
      .sort(sortOpt)
      .skip(skip)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  res.json({
    products,
    page,
    pages: Math.ceil(total / limit),
    total,
  });
});

// ─── GET /api/products/featured ─── منتجات مميزة ─────────
const getFeaturedProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({ isActive: true, isFeatured: true })
    .populate('category', 'name slug')
    .sort({ createdAt: -1 })
    .limit(8);
  res.json(products);
});

// ─── GET /api/products/new-arrivals ─── وصل حديثاً ────────
const getNewArrivals = asyncHandler(async (req, res) => {
  const products = await Product.find({ isActive: true, isNewArrival: true })
    .populate('category', 'name slug')
    .sort({ createdAt: -1 })
    .limit(8);
  res.json(products);
});

// ─── GET /api/products/:id ─── منتج واحد ─────────────────
const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate('category', 'name slug');
  if (!product || !product.isActive) {
    res.status(404);
    throw new Error('المنتج غير موجود');
  }
  res.json(product);
});

// ─── GET /api/products/admin/all ─── أدمن: كل المنتجات ───
const getAllProductsAdmin = asyncHandler(async (req, res) => {
  const page  = Number(req.query.page)  || 1;
  const limit = Number(req.query.limit) || 20;
  const skip  = (page - 1) * limit;

  const [products, total] = await Promise.all([
    Product.find()
      .populate('category', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Product.countDocuments(),
  ]);

  res.json({ products, page, pages: Math.ceil(total / limit), total });
});

// ─── POST /api/products ─── إنشاء منتج (أدمن) ────────────
const createProduct = asyncHandler(async (req, res) => {
  const {
    name, brand, description, price,
    discountPercent, category, stock,
    isNewArrival, isFeatured,
  } = req.body;

  if (!name || !brand || !price || !category) {
    res.status(400);
    throw new Error('الاسم والبراند والسعر والقسم مطلوبون');
  }

  // صور متعددة
  const images = req.files ? req.files.map(f => `/uploads/${f.filename}`) : [];

  const product = await Product.create({
    name, brand, description,
    price:          Number(price),
    discountPercent: Number(discountPercent) || 0,
    category,
    stock:          Number(stock) || 0,
    images,
    isNewArrival:   isNewArrival === 'true',
    isFeatured:     isFeatured   === 'true',
  });

  const populated = await product.populate('category', 'name slug');
  res.status(201).json(populated);
});

// ─── PUT /api/products/:id ─── تحديث منتج (أدمن) ─────────
const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('المنتج غير موجود');
  }

  const fields = [
    'name', 'brand', 'description', 'price',
    'discountPercent', 'category', 'stock',
    'isNewArrival', 'isFeatured', 'isActive',
  ];

  fields.forEach((field) => {
    if (typeof req.body[field] !== 'undefined') {
      // تحويل boolean strings
      if (['isNewArrival', 'isFeatured', 'isActive'].includes(field)) {
        product[field] = req.body[field] === 'true' || req.body[field] === true;
      } else if (['price', 'discountPercent', 'stock'].includes(field)) {
        product[field] = Number(req.body[field]);
      } else {
        product[field] = req.body[field];
      }
    }
  });

  // صور: existingImages = قائمة الصور القديمة "المُبقاة" بعد أي حذف فردي
  // من الواجهة، يتم إرسالها كـ JSON array. أي ملفات جديدة مرفوعة تُضاف فوقها.
  const oldImages = product.images;
  let keptImages = oldImages;
  if (typeof req.body.existingImages !== 'undefined') {
    try {
      const parsed = JSON.parse(req.body.existingImages);
      keptImages = Array.isArray(parsed) ? parsed : oldImages;
    } catch {
      keptImages = oldImages;
    }
  }

  // الصور اللي كانت موجودة قبل التعديل وما عادت موجودة بالقائمة المُبقاة
  // → تُحذف فعلياً من القرص حتى لا تتراكم ملفات يتيمة بمجلد uploads
  const removedImages = oldImages.filter((img) => !keptImages.includes(img));
  if (removedImages.length > 0) deleteFiles(removedImages);

  const newImages = req.files && req.files.length > 0
    ? req.files.map(f => `/uploads/${f.filename}`)
    : [];

  product.images = [...keptImages, ...newImages];

  const updated = await product.save();
  await updated.populate('category', 'name slug');
  res.json(updated);
});

// ─── DELETE /api/products/:id ─── حذف منتج (أدمن) ────────
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('المنتج غير موجود');
  }

  // حذف كل صور المنتج من القرص قبل حذف السجل من قاعدة البيانات
  deleteFiles(product.images);

  await product.deleteOne();
  res.json({ message: 'تم حذف المنتج بنجاح' });
});

// ─── POST /api/products/:id/reviews ─── إضافة تقييم ──────
const addReview = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;

  if (!rating) {
    res.status(400);
    throw new Error('التقييم مطلوب');
  }

  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('المنتج غير موجود');
  }

  // منع التقييم المكرر
  const alreadyReviewed = product.reviews.find(
    (r) => r.user.toString() === req.user._id.toString()
  );
  if (alreadyReviewed) {
    res.status(400);
    throw new Error('لقد قمت بتقييم هذا المنتج مسبقاً');
  }

  product.reviews.push({
    user:    req.user._id,
    name:    req.user.name,
    rating:  Number(rating),
    comment: comment || '',
  });

  product.updateRating();
  await product.save();

  res.status(201).json({ message: 'تم إضافة التقييم بنجاح' });
});

// ─── DELETE /api/products/:id/reviews/:reviewId ─── حذف تقييم (أدمن) ──
const deleteReview = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('المنتج غير موجود');
  }

  product.reviews = product.reviews.filter(
    (r) => r._id.toString() !== req.params.reviewId
  );
  product.updateRating();
  await product.save();

  res.json({ message: 'تم حذف التقييم' });
});

module.exports = {
  getProducts,
  getFeaturedProducts,
  getNewArrivals,
  getProductById,
  getAllProductsAdmin,
  createProduct,
  updateProduct,
  deleteProduct,
  addReview,
  deleteReview,
};