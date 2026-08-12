const fs = require('fs');
const path = require('path');

// ─── حذف ملف صورة واحد من مجلد uploads بأمان ────────────────
// imagePath: القيمة المخزّنة بقاعدة البيانات، مثل "/uploads/product-123.jpg"
// الدالة لا تكسر التنفيذ لو الملف غير موجود أصلاً (idempotent)
const deleteFile = (imagePath) => {
  if (!imagePath) return;

  // نتجاهل أي رابط خارجي (http/https) لأنه مش ملف محلي بالسيرفر
  if (/^https?:\/\//i.test(imagePath)) return;

  // اسم الملف فقط، لمنع أي محاولة Path Traversal (../../etc)
  const filename = path.basename(imagePath);
  const fullPath = path.join(__dirname, '..', 'uploads', filename);

  fs.unlink(fullPath, (err) => {
    if (err && err.code !== 'ENOENT') {
      console.error(`⚠️ فشل حذف الملف ${filename}:`, err.message);
    }
  });
};

// ─── حذف عدة صور دفعة واحدة ──────────────────────────────────
const deleteFiles = (imagePaths = []) => {
  imagePaths.forEach(deleteFile);
};

module.exports = { deleteFile, deleteFiles };