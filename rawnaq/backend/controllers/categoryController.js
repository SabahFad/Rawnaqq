const asyncHandler = require('express-async-handler');
const Category = require('../models/Category');
const { deleteFile } = require('../utils/deleteFile');

// ─── GET /api/categories ─── جلب كل الأقسام ───────────────
const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({ isActive: true }).sort({ createdAt: -1 });
  res.json(categories);
});

// ─── GET /api/categories/all ─── أدمن: كل الأقسام ─────────
const getAllCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort({ createdAt: -1 });
  res.json(categories);
});

// ─── GET /api/categories/:id ─── قسم واحد ─────────────────
const getCategoryById = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    res.status(404);
    throw new Error('القسم غير موجود');
  }
  res.json(category);
});

// ─── POST /api/categories ─── إنشاء قسم (أدمن) ───────────
const createCategory = asyncHandler(async (req, res) => {
  const { name } = req.body;

  if (!name) {
    res.status(400);
    throw new Error('اسم القسم مطلوب');
  }

  const exists = await Category.findOne({ name });
  if (exists) {
    res.status(400);
    throw new Error('هذا القسم موجود مسبقاً');
  }

  const image = req.file ? `/uploads/${req.file.filename}` : '';

  const category = await Category.create({ name, image });
  res.status(201).json(category);
});

// ─── PUT /api/categories/:id ─── تحديث قسم (أدمن) ────────
const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    res.status(404);
    throw new Error('القسم غير موجود');
  }

  const { name, isActive } = req.body;

  if (name) {
    category.name = name;
    // إعادة توليد الـ slug عند تغيير الاسم
    category.slug = name
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^\w\u0600-\u06FF-]/g, '');
  }
  if (typeof isActive !== 'undefined') category.isActive = isActive;

  if (req.file) {
    // حذف صورة القسم القديمة من القرص قبل استبدالها بالجديدة
    const oldImage = category.image;
    category.image = `/uploads/${req.file.filename}`;
    if (oldImage) deleteFile(oldImage);
  }

  const updated = await category.save();
  res.json(updated);
});

// ─── DELETE /api/categories/:id ─── حذف قسم (أدمن) ───────
const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    res.status(404);
    throw new Error('القسم غير موجود');
  }

  // حذف صورة القسم من القرص قبل حذف السجل
  if (category.image) deleteFile(category.image);

  await category.deleteOne();
  res.json({ message: 'تم حذف القسم بنجاح' });
});

module.exports = {
  getCategories,
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};