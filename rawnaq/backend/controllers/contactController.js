const asyncHandler = require('express-async-handler');
const ContactMessage = require('../models/ContactMessage');

// ─── @desc    إرسال رسالة تواصل جديدة
// ─── @route   POST /api/contact
// ─── @access  Public
const createMessage = asyncHandler(async (req, res) => {
  const { name, email, phone, subject, message } = req.body;

  if (!name || !email || !message) {
    res.status(400);
    throw new Error('الاسم والبريد الإلكتروني ونص الرسالة مطلوبون');
  }

  const contactMessage = await ContactMessage.create({
    name,
    email,
    phone,
    subject,
    message,
  });

  res.status(201).json({
    success: true,
    message: 'تم إرسال رسالتك بنجاح، سنتواصل معك قريباً',
    data: contactMessage,
  });
});

// ─── @desc    جلب كل رسائل التواصل (أدمن)
// ─── @route   GET /api/contact
// ─── @access  Private/Admin
const getMessages = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;
  const skip = (page - 1) * limit;

  const filter = {};
  if (req.query.isRead) filter.isRead = req.query.isRead === 'true';

  const [messages, total, unreadCount] = await Promise.all([
    ContactMessage.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    ContactMessage.countDocuments(filter),
    ContactMessage.countDocuments({ isRead: false }),
  ]);

  res.json({
    messages,
    page,
    pages: Math.ceil(total / limit),
    total,
    unreadCount,
  });
});

// ─── @desc    جلب رسالة واحدة (أدمن)
// ─── @route   GET /api/contact/:id
// ─── @access  Private/Admin
const getMessageById = asyncHandler(async (req, res) => {
  const message = await ContactMessage.findById(req.params.id);
  if (!message) {
    res.status(404);
    throw new Error('الرسالة غير موجودة');
  }
  res.json(message);
});

// ─── @desc    تعليم رسالة كمقروءة/غير مقروءة (أدمن)
// ─── @route   PATCH /api/contact/:id/read
// ─── @access  Private/Admin
const markAsRead = asyncHandler(async (req, res) => {
  const message = await ContactMessage.findById(req.params.id);
  if (!message) {
    res.status(404);
    throw new Error('الرسالة غير موجودة');
  }

  message.isRead = typeof req.body.isRead !== 'undefined' ? Boolean(req.body.isRead) : true;
  await message.save();

  res.json(message);
});

// ─── @desc    حذف رسالة (أدمن)
// ─── @route   DELETE /api/contact/:id
// ─── @access  Private/Admin
const deleteMessage = asyncHandler(async (req, res) => {
  const message = await ContactMessage.findById(req.params.id);
  if (!message) {
    res.status(404);
    throw new Error('الرسالة غير موجودة');
  }

  await message.deleteOne();
  res.json({ message: 'تم حذف الرسالة بنجاح' });
});

module.exports = {
  createMessage,
  getMessages,
  getMessageById,
  markAsRead,
  deleteMessage,
};