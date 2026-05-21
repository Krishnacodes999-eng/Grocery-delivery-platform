const express = require('express');
const router = express.Router();
const {
  getProducts, getProductById, createProduct, updateProduct,
  deleteProduct, getExpiryAudit, applyDiscount, getAdminStats,
} = require('../controllers/productController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

router.get('/', getProducts);
router.get('/expiry-audit', protect, restrictTo('admin'), getExpiryAudit);
router.get('/admin-stats', protect, restrictTo('admin'), getAdminStats);
router.get('/:id', getProductById);
router.post('/', protect, restrictTo('admin'), createProduct);
router.put('/:id', protect, restrictTo('admin'), updateProduct);
router.patch('/:id/discount', protect, restrictTo('admin'), applyDiscount);
router.delete('/:id', protect, restrictTo('admin'), deleteProduct);

module.exports = router;
