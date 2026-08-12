const { body, validationResult } = require('express-validator');

// ─── Middleware مركزي: يجمع نتائج التحقق ويرجع رسالة عربية موحّدة ──────
// يوضع بعد أي مجموعة قواعد validation في نهاية السلسلة
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();

  // نأخذ أول رسالة خطأ فقط لتوحيد شكل الرد مع باقي الـ API
  // (كل رسائل الأخطاء بالمشروع موحّدة بحقل message نصي وليس مصفوفة)
  const firstError = errors.array()[0].msg;

  res.status(400).json({
    success: false,
    message: firstError,
    errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
  });
};

// ─── قواعد التحقق: تسجيل مستخدم جديد ────────────────────────
const registerRules = [
  body('name')
    .trim()
    .notEmpty().withMessage('الاسم مطلوب')
    .isLength({ min: 2, max: 50 }).withMessage('الاسم يجب أن يكون بين 2 و 50 حرفاً'),
  body('email')
    .trim()
    .notEmpty().withMessage('البريد الإلكتروني مطلوب')
    .isEmail().withMessage('صيغة البريد الإلكتروني غير صحيحة')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('كلمة المرور مطلوبة')
    .isLength({ min: 6 }).withMessage('كلمة المرور يجب أن تكون 6 أحرف على الأقل'),
  body('phone')
    .optional({ checkFalsy: true })
    .isLength({ min: 7, max: 20 }).withMessage('رقم الهاتف غير صحيح'),
];

// ─── قواعد التحقق: تسجيل الدخول ─────────────────────────────
const loginRules = [
  body('email')
    .trim()
    .notEmpty().withMessage('البريد الإلكتروني مطلوب')
    .isEmail().withMessage('صيغة البريد الإلكتروني غير صحيحة')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('كلمة المرور مطلوبة'),
];

// ─── قواعد التحقق: طلب استرجاع كلمة المرور ──────────────────
const forgotPasswordRules = [
  body('email')
    .trim()
    .notEmpty().withMessage('البريد الإلكتروني مطلوب')
    .isEmail().withMessage('صيغة البريد الإلكتروني غير صحيحة')
    .normalizeEmail(),
];

// ─── قواعد التحقق: إنشاء منتج (أدمن) ────────────────────────
// ملاحظة: بما إن الطلب multipart/form-data (فيه رفع صور)، القيم
// كلها بتوصل كنصوص، لذلك نستخدم isFloat/isInt مع تحويل صريح لاحقاً بالكونترولر
const createProductRules = [
  body('name')
    .trim()
    .notEmpty().withMessage('اسم المنتج مطلوب')
    .isLength({ min: 2, max: 100 }).withMessage('اسم المنتج يجب أن يكون بين 2 و 100 حرف'),
  body('brand')
    .trim()
    .notEmpty().withMessage('اسم البراند مطلوب'),
  body('price')
    .notEmpty().withMessage('السعر مطلوب')
    .isFloat({ min: 0 }).withMessage('السعر يجب أن يكون رقماً موجباً'),
  body('discountPercent')
    .optional({ checkFalsy: true })
    .isFloat({ min: 0, max: 100 }).withMessage('نسبة الخصم يجب أن تكون بين 0 و 100'),
  body('category')
    .notEmpty().withMessage('القسم مطلوب')
    .isMongoId().withMessage('معرّف القسم غير صحيح'),
  body('stock')
    .optional({ checkFalsy: true })
    .isInt({ min: 0 }).withMessage('الكمية يجب أن تكون رقماً صحيحاً موجباً'),
];

// ─── قواعد التحقق: إنشاء طلب (Order) ────────────────────────
const createOrderRules = [
  body('items')
    .isArray({ min: 1 }).withMessage('لا توجد منتجات في الطلب'),
  body('items.*.product')
    .isMongoId().withMessage('معرّف منتج غير صحيح بالطلب'),
  body('items.*.quantity')
    .isInt({ min: 1 }).withMessage('الكمية يجب أن تكون رقماً صحيحاً موجباً'),
  body('shippingAddress.name')
    .trim().notEmpty().withMessage('اسم المستلم مطلوب'),
  body('shippingAddress.phone')
    .trim().notEmpty().withMessage('رقم هاتف المستلم مطلوب'),
  body('shippingAddress.city')
    .trim().notEmpty().withMessage('المدينة مطلوبة'),
  body('shippingAddress.street')
    .trim().notEmpty().withMessage('الشارع/العنوان مطلوب'),
  body('paymentMethod')
    .optional({ checkFalsy: true })
    .isIn(['cash', 'card', 'transfer']).withMessage('طريقة دفع غير مدعومة'),
];

// ─── قواعد التحقق: إنشاء كوبون (أدمن) ───────────────────────
const createCouponRules = [
  body('code')
    .trim()
    .notEmpty().withMessage('كود الكوبون مطلوب')
    .isLength({ min: 3, max: 20 }).withMessage('كود الكوبون يجب أن يكون بين 3 و 20 حرفاً'),
  body('discount')
    .notEmpty().withMessage('نسبة/قيمة الخصم مطلوبة')
    .isFloat({ min: 1, max: 100 }).withMessage('الخصم يجب أن يكون رقماً بين 1 و 100'),
  body('discountType')
    .optional({ checkFalsy: true })
    .isIn(['percentage', 'fixed']).withMessage('نوع الخصم غير مدعوم'),
  body('minOrderAmount')
    .optional({ checkFalsy: true })
    .isFloat({ min: 0 }).withMessage('الحد الأدنى للطلب يجب أن يكون رقماً موجباً'),
  body('expireDate')
    .notEmpty().withMessage('تاريخ انتهاء الكوبون مطلوب')
    .isISO8601().withMessage('صيغة تاريخ الانتهاء غير صحيحة'),
];

module.exports = {
  validate,
  registerRules,
  loginRules,
  forgotPasswordRules,
  createProductRules,
  createOrderRules,
  createCouponRules,
};