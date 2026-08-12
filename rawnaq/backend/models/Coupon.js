const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, 'كود الكوبون مطلوب'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    discount: {
      type: Number,
      required: [true, 'نسبة الخصم مطلوبة'],
      min: 1,
      max: 100,
    },
    discountType: {
      type: String,
      enum: ['percentage', 'fixed'],
      default: 'percentage',
    },
    minOrderAmount: {
      type: Number,
      default: 0,
    },
    maxUses: {
      type: Number,
      default: null, // null = غير محدود
    },
    usedCount: {
      type: Number,
      default: 0,
    },
    usedBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      }
    ],
    expireDate: {
      type: Date,
      required: [true, 'تاريخ انتهاء الكوبون مطلوب'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// ─── التحقق من صلاحية الكوبون ──────────────────────────
couponSchema.methods.isValid = function (userId, orderAmount) {
  if (!this.isActive) return { valid: false, message: 'الكوبون غير نشط' };
  if (new Date() > this.expireDate) return { valid: false, message: 'انتهت صلاحية الكوبون' };
  if (this.maxUses && this.usedCount >= this.maxUses) return { valid: false, message: 'تم استخدام الكوبون بالحد الأقصى' };
  if (this.usedBy.includes(userId)) return { valid: false, message: 'لقد استخدمت هذا الكوبون من قبل' };
  if (orderAmount < this.minOrderAmount) return { valid: false, message: `الحد الأدنى للطلب ${this.minOrderAmount} ₪` };
  return { valid: true };
};

module.exports = mongoose.model('Coupon', couponSchema);