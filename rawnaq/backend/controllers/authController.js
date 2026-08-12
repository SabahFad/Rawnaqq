const asyncHandler = require('express-async-handler');
const crypto = require('crypto');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const { sendEmail, buildResetPasswordEmail, buildWelcomeEmail } = require('../utils/sendEmail');

// ─── @desc    تسجيل مستخدم جديد
// ─── @route   POST /api/auth/register
// ─── @access  Public
const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;

  // التحقق من البيانات
  if (!name || !email || !password) {
    res.status(400);
    throw new Error('الاسم والبريد الإلكتروني وكلمة المرور مطلوبة');
  }

  // التحقق من وجود المستخدم
  const userExists = await User.findOne({ email });
  if (userExists) {
    res.status(400);
    throw new Error('البريد الإلكتروني مستخدم من قبل');
  }

  // إنشاء المستخدم
  const user = await User.create({ name, email, password, phone });

  if (user) {
    // إرسال إيميل ترحيب — لا نستخدم await بشكل حاجز على الرد،
    // وأي فشل بالإرسال لا يجب أن يفشّل عملية التسجيل نفسها
    sendEmail({
      to: user.email,
      subject: '🌸 أهلاً بك في Rawnaq',
      html: buildWelcomeEmail(user.name),
    }).catch(() => {});

    res.status(201).json({
      success: true,
      data: {
        _id:   user._id,
        name:  user.name,
        email: user.email,
        phone: user.phone,
        role:  user.role,
      },
      token: generateToken(user._id),
    });
  } else {
    res.status(400);
    throw new Error('بيانات المستخدم غير صحيحة');
  }
});

// ─── @desc    تسجيل الدخول
// ─── @route   POST /api/auth/login
// ─── @access  Public
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error('البريد الإلكتروني وكلمة المرور مطلوبان');
  }

  // جلب المستخدم مع الباسورد (select: false في المودل)
  const user = await User.findOne({ email }).select('+password');

  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error('البريد الإلكتروني أو كلمة المرور غير صحيحة');
  }

  if (!user.isActive) {
    res.status(403);
    throw new Error('تم تعطيل حسابك، تواصل مع الدعم');
  }

  res.json({
    success: true,
    data: {
      _id:     user._id,
      name:    user.name,
      email:   user.email,
      phone:   user.phone,
      role:    user.role,
      address: user.address,
    },
    token: generateToken(user._id),
  });
});

// ─── @desc    الحصول على بيانات المستخدم الحالي
// ─── @route   GET /api/auth/me
// ─── @access  Private
const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  res.json({
    success: true,
    data: user,
  });
});

// ─── @desc    تحديث بيانات الملف الشخصي
// ─── @route   PUT /api/auth/me
// ─── @access  Private
const updateMe = asyncHandler(async (req, res) => {
  const { name, phone, address } = req.body;

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name, phone, address },
    { new: true, runValidators: true }
  );

  res.json({
    success: true,
    data: user,
  });
});

// ─── @desc    تغيير كلمة المرور
// ─── @route   PUT /api/auth/change-password
// ─── @access  Private
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    res.status(400);
    throw new Error('كلمة المرور الحالية والجديدة مطلوبتان');
  }

  const user = await User.findById(req.user._id).select('+password');

  if (!(await user.matchPassword(currentPassword))) {
    res.status(401);
    throw new Error('كلمة المرور الحالية غير صحيحة');
  }

  user.password = newPassword;
  await user.save();

  res.json({
    success: true,
    message: 'تم تغيير كلمة المرور بنجاح',
    token: generateToken(user._id),
  });
});

// ─── @desc    طلب استرجاع كلمة المرور (توليد رابط إعادة التعيين)
// ─── @route   POST /api/auth/forgot-password
// ─── @access  Public
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  if (!email) {
    res.status(400);
    throw new Error('البريد الإلكتروني مطلوب');
  }

  const user = await User.findOne({ email });

  // ملاحظة أمنية: لا نكشف إن كان الإيميل موجود أو لا بنفس الرسالة،
  // حتى لا يتم استغلال الـ endpoint لمعرفة إيميلات مسجّلة بالنظام
  if (!user) {
    return res.json({
      success: true,
      message: 'إذا كان البريد الإلكتروني مسجّلاً لدينا، سيتم إرسال رابط استرجاع كلمة المرور إليه',
    });
  }

  const resetToken = user.getResetPasswordToken();
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password/${resetToken}`;

  const sent = await sendEmail({
    to: user.email,
    subject: '🌸 استرجاع كلمة المرور - Rawnaq',
    html: buildResetPasswordEmail(resetUrl),
  });

  // لو فشل الإرسال فعلياً (مشكلة إعداد SMTP مثلاً)، نتراجع عن التوكن
  // حتى لا يبقى صالحاً بدون أي وسيلة وصلت للمستخدم لاستخدامه
  if (!sent) {
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save({ validateBeforeSave: false });

    res.status(500);
    throw new Error('تعذّر إرسال بريد استرجاع كلمة المرور، حاولي لاحقاً');
  }

  res.json({
    success: true,
    message: 'إذا كان البريد الإلكتروني مسجّلاً لدينا، سيتم إرسال رابط استرجاع كلمة المرور إليه',
  });
});

// ─── @desc    إعادة تعيين كلمة المرور عبر التوكن
// ─── @route   PUT /api/auth/reset-password/:token
// ─── @access  Public
const resetPassword = asyncHandler(async (req, res) => {
  const { password } = req.body;

  if (!password || password.length < 6) {
    res.status(400);
    throw new Error('كلمة المرور يجب أن تكون 6 أحرف على الأقل');
  }

  const hashedToken = crypto
    .createHash('sha256')
    .update(req.params.token)
    .digest('hex');

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpire: { $gt: Date.now() },
  }).select('+resetPasswordToken +resetPasswordExpire');

  if (!user) {
    res.status(400);
    throw new Error('رابط استرجاع كلمة المرور غير صحيح أو منتهي الصلاحية');
  }

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  res.json({
    success: true,
    message: 'تم تغيير كلمة المرور بنجاح، يمكنكِ تسجيل الدخول الآن',
    token: generateToken(user._id),
  });
});

module.exports = {
  register,
  login,
  getMe,
  updateMe,
  changePassword,
  forgotPassword,
  resetPassword,
};