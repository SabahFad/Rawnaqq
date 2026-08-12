const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const addressSchema = new mongoose.Schema({
  street:  { type: String },
  city:    { type: String },
  country: { type: String, default: 'فلسطين' },
}, { _id: false });

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'الاسم مطلوب'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'البريد الإلكتروني مطلوب'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'صيغة البريد غير صحيحة'],
    },
    password: {
      type: String,
      required: [true, 'كلمة المرور مطلوبة'],
      minlength: [6, 'كلمة المرور يجب أن تكون 6 أحرف على الأقل'],
      select: false, // لا يُرجع في الاستعلامات افتراضياً
    },
    phone: {
      type: String,
      trim: true,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    avatar: {
      type: String,
      default: '',
    },
    address: addressSchema,
    isActive: {
      type: Boolean,
      default: true,
    },
    // ─── قائمة الأمنيات (Wishlist) — المرحلة 4.1 ────────────
    // مصفوفة معرّفات منتجات يحتفظ بها المستخدم لوقت لاحق
    wishlist: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
      },
    ],
    resetPasswordToken: {
      type: String,
      select: false,
    },
    resetPasswordExpire: {
      type: Date,
      select: false,
    },
  },
  { timestamps: true }
);

// ─── تشفير كلمة المرور قبل الحفظ ────────────────────────
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// ─── مقارنة كلمة المرور ──────────────────────────────────
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// ─── توليد توكن استرجاع كلمة المرور ──────────────────────
// بيرجع التوكن الخام (يُرسل للمستخدم عبر رابط)، وبيخزن نسخة
// مشفّرة (hash) منه فقط بقاعدة البيانات لأسباب أمنية.
userSchema.methods.getResetPasswordToken = function () {
  const resetToken = crypto.randomBytes(32).toString('hex');

  this.resetPasswordToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');

  this.resetPasswordExpire = Date.now() + 30 * 60 * 1000; // صالح لمدة 30 دقيقة

  return resetToken;
};

module.exports = mongoose.model('User', userSchema);