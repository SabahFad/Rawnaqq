const express = require('express');
const router = express.Router();
const {
  validateCoupon,
  getCoupons,
  getCouponById,
  createCoupon,
  updateCoupon,
  deleteCoupon,
} = require('../controllers/couponController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { validate, createCouponRules } = require('../middleware/validators');

// User protected
router.post('/validate', protect, validateCoupon);

// Admin only
router.get('/',       protect, adminOnly, getCoupons);
router.get('/:id',    protect, adminOnly, getCouponById);
router.post('/',      protect, adminOnly, createCouponRules, validate, createCoupon);
router.put('/:id',    protect, adminOnly, updateCoupon);
router.delete('/:id', protect, adminOnly, deleteCoupon);

module.exports = router;