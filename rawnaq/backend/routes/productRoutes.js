const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/productController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
const { validate, createProductRules } = require('../middleware/validators');

// ─── Public routes ─────────────────────────────────────────
router.get('/',              getProducts);
router.get('/featured',      getFeaturedProducts);
router.get('/new-arrivals',  getNewArrivals);
router.get('/:id',           getProductById);

// ─── Protected: user ───────────────────────────────────────
router.post('/:id/reviews',              protect, addReview);

// ─── Admin only ────────────────────────────────────────────
// ملاحظة: upload middleware لازم يجي قبل الـ validators لأن الطلب
// multipart/form-data، وmulter هو اللي بيفكّك req.body قبل ما توصل لقواعد التحقق
router.get('/admin/all',                 protect, adminOnly, getAllProductsAdmin);
router.post('/',                         protect, adminOnly, upload.array('images', 5), createProductRules, validate, createProduct);
router.put('/:id',                       protect, adminOnly, upload.array('images', 5), updateProduct);
router.delete('/:id',                    protect, adminOnly, deleteProduct);
router.delete('/:id/reviews/:reviewId',  protect, adminOnly, deleteReview);

module.exports = router;