const express = require('express');
const viewController = require('../controllers/viewController');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/login', viewController.loginPage);
router.get('/register', viewController.registerPage);
router.get('/dashboard', requireAuth, requireRole('customer'), viewController.customerDashboard);
router.get('/customer/create-order', requireAuth, requireRole('customer'), viewController.createOrderPage);
router.get('/customer/orders', requireAuth, requireRole('customer'), viewController.customerOrdersPage);
router.get('/customer/orders/:id', requireAuth, requireRole('customer'), viewController.customerOrderDetailPage);
router.get('/customer/orders/:id/tracking', requireAuth, requireRole('customer'), viewController.customerTrackingPage);
router.get('/customer/orders/:id/reschedule', requireAuth, requireRole('customer'), viewController.customerReschedulePage);
router.get('/agent/dashboard', viewController.agentDashboard);
router.get('/admin/dashboard', viewController.adminDashboard);
router.get('/admin/orders', viewController.adminOrdersPage);
router.get('/admin/agents', viewController.adminAgentsPage);
router.get('/admin/zones', viewController.adminZonesPage);
router.get('/admin/rates', viewController.adminRatesPage);

module.exports = router;
