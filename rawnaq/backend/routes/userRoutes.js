// backend/routes/userRoutes.js
const express = require('express');
const router = express.Router();
const User = require('../models/User');
const asyncHandler = require('express-async-handler');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// GET /api/users — جلب كل المستخدمين
router.get('/', protect, adminOnly, asyncHandler(async (req, res) => {
  const page  = Number(req.query.page)  || 1;
  const limit = Number(req.query.limit) || 10;
  const skip  = (page - 1) * limit;
  const filter = {};
  if (req.query.role)   filter.role = req.query.role;
  if (req.query.search) {
    const rx = new RegExp(req.query.search, 'i');
    filter.$or = [{ name: rx }, { email: rx }];
  }
  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);
  res.json({ users, page, pages: Math.ceil(total / limit), total });
}));

// PATCH /api/users/:id/status — تفعيل/تعطيل
router.patch('/:id/status', protect, adminOnly, asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) { res.status(404); throw new Error('المستخدم غير موجود'); }
  user.isActive = Boolean(req.body.isActive);
  await user.save();
  res.json(user);
}));

// DELETE /api/users/:id — حذف مستخدم
router.delete('/:id', protect, adminOnly, asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) { res.status(404); throw new Error('المستخدم غير موجود'); }
  if (user.role === 'admin') { res.status(400); throw new Error('لا يمكن حذف الأدمن'); }
  await user.deleteOne();
  res.json({ message: 'تم الحذف' });
}));

module.exports = router;