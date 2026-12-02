const express = require('express');
const {
  getMyOrders,
  getSellerOrders,
  getAllOrders,
  updateOrderStatus,
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/my-orders', getMyOrders);
router.get(
  '/seller-orders',
  authorize('salesperson', 'admin'),
  getSellerOrders
);
router.get('/', authorize('admin'), getAllOrders);
router.patch('/:id/status', authorize('admin'), updateOrderStatus);

module.exports = router;
