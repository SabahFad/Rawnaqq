const express = require('express');
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  deleteOrder,
  getOrderStats,
} = require('../controllers/orderController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { validate, createOrderRules } = require('../middleware/validators');

// User protected
router.post('/',     protect, createOrderRules, validate, createOrder);
router.get('/my',    protect, getMyOrders);
router.get('/:id',   protect, getOrderById);

// Admin only
router.get('/',               protect, adminOnly, getAllOrders);
router.get('/admin/stats',    protect, adminOnly, getOrderStats);
router.put('/:id/status',     protect, adminOnly, updateOrderStatus);
router.delete('/:id',         protect, adminOnly, deleteOrder);

module.exports = router;