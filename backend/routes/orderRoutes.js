const express = require('express');
const router = express.Router();
const {
  placeOrder, getMyOrders, getOrderById, getAllOrders,
  getPartnerOrders, updateOrderStatus, getAdminOrderStats,
} = require('../controllers/orderController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

router.post('/', protect, restrictTo('customer'), placeOrder);
router.get('/my-orders', protect, restrictTo('customer'), getMyOrders);
router.get('/all', protect, restrictTo('admin'), getAllOrders);
router.get('/partner-orders', protect, restrictTo('partner'), getPartnerOrders);
router.get('/admin-stats', protect, restrictTo('admin'), getAdminOrderStats);
router.get('/:id', protect, getOrderById);
router.patch('/:id/status', protect, restrictTo('partner', 'admin'), updateOrderStatus);

module.exports = router;
