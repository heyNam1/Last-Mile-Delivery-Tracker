const express = require('express');
const { getAdminOrders, getCustomerList, getAdminSummary } = require('../controllers/adminController');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/orders', requireAuth, requireRole('admin'), getAdminOrders);
router.get('/customers', requireAuth, requireRole('admin'), getCustomerList);
router.get('/summary', requireAuth, requireRole('admin'), getAdminSummary);

module.exports = router;
