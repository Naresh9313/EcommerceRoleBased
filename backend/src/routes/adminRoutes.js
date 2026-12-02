const express = require('express');
const {
  getUsers,
  updateUserRole,
  deleteUser,
  getAdminStats,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/users', getUsers);
router.patch('/users/:id/role', updateUserRole);
router.delete('/users/:id', deleteUser);
router.get('/stats', getAdminStats);

module.exports = router;
