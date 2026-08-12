const nodemailer = require('nodemailer');

// ─── إعداد transporter مرة واحدة عند تحميل الملف ────────────
// يدعم أي مزوّد SMTP (Gmail App Password، Mailtrap، Resend، SendGrid...)
// عبر متغيرات البيئة EMAIL_HOST / EMAIL_PORT / EMAIL_USER / EMAIL_PASS
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT) || 587,
  secure: Number(process.env.EMAIL_PORT) === 465, // true لبورت 465 (SSL)، false للباقي (STARTTLS)
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// ─── دالة إرسال بريد عامة ────────────────────────────────────
// options: { to, subject, html }
// لا ترمي استثناء للخارج عند الفشل حتى لا توقف تنفيذ الـ request الأساسي
// (مثلاً فشل إرسال إيميل ترحيب لا يجب أن يفشّل عملية التسجيل نفسها)
const sendEmail = async ({ to, subject, html }) => {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM || `"Rawnaq 🌸" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });
    console.log(`📧 تم إرسال إيميل بنجاح إلى: ${to}`);
    return true;
  } catch (error) {
    console.error(`❌ فشل إرسال إيميل إلى ${to}:`, error.message);
    return false;
  }
};

// ─── قالب: استرجاع كلمة المرور ───────────────────────────────
const buildResetPasswordEmail = (resetUrl) => `
  <div dir="rtl" style="font-family: Tahoma, Arial, sans-serif; max-width: 480px; margin: 0 auto; background: #fdf6f9; padding: 32px; border-radius: 16px;">
    <h2 style="color: #c2185b; margin: 0 0 16px;">🌸 استرجاع كلمة المرور</h2>
    <p style="color: #444; font-size: 14px; line-height: 1.8;">
      وصلنا طلب لاسترجاع كلمة المرور الخاصة بحسابك في Rawnaq.
      اضغطي على الزر التالي لتعيين كلمة مرور جديدة. هذا الرابط صالح لمدة 30 دقيقة فقط.
    </p>
    <div style="text-align: center; margin: 28px 0;">
      <a href="${resetUrl}" style="background: linear-gradient(135deg, #c2185b, #7b1fa2); color: #fff; text-decoration: none; padding: 13px 32px; border-radius: 10px; font-weight: 700; font-size: 14px; display: inline-block;">
        إعادة تعيين كلمة المرور
      </a>
    </div>
    <p style="color: #999; font-size: 12px; line-height: 1.6;">
      إذا لم تطلبي هذا، تجاهلي هذا البريد ولن يتم تغيير أي شيء بحسابك.
    </p>
  </div>
`;

// ─── قالب: ترحيب بحساب جديد ─────────────────────────────────
const buildWelcomeEmail = (name) => `
  <div dir="rtl" style="font-family: Tahoma, Arial, sans-serif; max-width: 480px; margin: 0 auto; background: #fdf6f9; padding: 32px; border-radius: 16px;">
    <h2 style="color: #c2185b; margin: 0 0 16px;">🌸 أهلاً بك في Rawnaq</h2>
    <p style="color: #444; font-size: 14px; line-height: 1.8;">
      مرحباً ${name}،<br>
      تم إنشاء حسابك بنجاح. نتمنى لك تجربة تسوّق ممتعة معنا!
    </p>
  </div>
`;

// ─── قالب: تأكيد الطلب ──────────────────────────────────────
const buildOrderConfirmationEmail = (order) => `
  <div dir="rtl" style="font-family: Tahoma, Arial, sans-serif; max-width: 480px; margin: 0 auto; background: #fdf6f9; padding: 32px; border-radius: 16px;">
    <h2 style="color: #c2185b; margin: 0 0 16px;">🌸 تم استلام طلبك</h2>
    <p style="color: #444; font-size: 14px; line-height: 1.8;">
      شكراً لتسوقك من Rawnaq! رقم طلبك هو
      <strong>#${order._id.toString().slice(-6).toUpperCase()}</strong>.
    </p>
    <p style="color: #444; font-size: 14px; line-height: 1.8;">
      الإجمالي: <strong>₪${order.totalPrice.toFixed(2)}</strong><br>
      طريقة الدفع: <strong>${order.paymentMethod === 'cash' ? 'الدفع عند الاستلام' : order.paymentMethod === 'card' ? 'بطاقة بنكية' : 'تحويل بنكي'}</strong>
    </p>
    <p style="color: #999; font-size: 12px;">سنقوم بإعلامك عند تحديث حالة طلبك.</p>
  </div>
`;

module.exports = {
  sendEmail,
  buildResetPasswordEmail,
  buildWelcomeEmail,
  buildOrderConfirmationEmail,
};