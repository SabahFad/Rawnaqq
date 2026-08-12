const express = require('express');
const router = express.Router();
const {
  register,
  login,
  getMe,
  updateMe,
  changePassword,
  forgotPassword,
  resetPassword,
} = require('../controllers/authController');
const { getWishlist, toggleWishlist } = require('../controllers/wishlistController');
const { protect } = require('../middleware/authMiddleware');
const { authLimiter } = require('../middleware/rateLimiter');
const {
  validate,
  registerRules,
  loginRules,
  forgotPasswordRules,
} = require('../middleware/validators');

// Public routes
router.post('/register',              authLimiter, registerRules,       validate, register);
router.post('/login',                 authLimiter, loginRules,          validate, login);
router.post('/forgot-password',       authLimiter, forgotPasswordRules, validate, forgotPassword);
router.put('/reset-password/:token',  resetPassword);

// Private routes
router.get('/me',              protect, getMe);
router.put('/me',              protect, updateMe);
router.put('/change-password', protect, changePassword);

// ─── Wishlist (المرحلة 4.1) ────────────────────────────────
router.get('/wishlist',             protect, getWishlist);
router.post('/wishlist/:productId', protect, toggleWishlist);

module.exports = router;