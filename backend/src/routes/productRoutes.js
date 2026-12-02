const express = require('express');
const {
  getProducts,
  getCategories,
  getMyProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/', getProducts);
router.get('/categories', getCategories);
router.get(
  '/seller/my-products',
  protect,
  authorize('admin', 'salesperson'),
  getMyProducts
);
router.get('/:id', getProductById);

router.post(
  '/',
  protect,
  authorize('admin', 'salesperson'),
  upload.single('image'),
  createProduct
);
router.put(
  '/:id',
  protect,
  authorize('admin', 'salesperson'),
  upload.single('image'),
  updateProduct
);
router.delete(
  '/:id',
  protect,
  authorize('admin', 'salesperson'),
  deleteProduct
);

module.exports = router;
