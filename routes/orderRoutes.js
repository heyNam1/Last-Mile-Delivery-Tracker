const express = require('express');
const {
  calculatePrice,
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
  assignAgent,
  autoAssignOrder,
  rescheduleOrder,
} = require('../controllers/orderController');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.post('/calculate-price', requireAuth, requireRole('customer', 'admin'), calculatePrice);
router.post('/', requireAuth, requireRole('customer', 'admin'), createOrder);
router.get('/', requireAuth, getOrders);
router.get('/:id', requireAuth, getOrderById);
router.put('/:id/status', requireAuth, requireRole('admin', 'agent'), updateOrderStatus);
router.post('/:id/assign', requireAuth, requireRole('admin'), assignAgent);
router.post('/:id/auto-assign', requireAuth, requireRole('admin'), autoAssignOrder);
router.post('/:id/reschedule', requireAuth, requireRole('customer', 'admin'), rescheduleOrder);

module.exports = router;
