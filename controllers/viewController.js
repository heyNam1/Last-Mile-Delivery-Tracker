const Order = require('../models/Order');
const Zone = require('../models/Zone');
const User = require('../models/User');

function renderPage(res, viewName, data = {}) {
  res.render(viewName, {
    ...data,
    role: data.role || 'guest',
    user: data.user || {},
    pageTitle: viewName,
  });
}

async function loginPage(req, res) {
  renderPage(res, 'login');
}

async function registerPage(req, res) {
  renderPage(res, 'register');
}

async function customerDashboard(req, res) {
  const user = req.user || {};
  const orders = req.user ? await Order.find({ customer: req.user.id }).populate('assignedAgent pickupZone dropZone').sort({ createdAt: -1 }) : [];
  renderPage(res, 'dashboard', { role: 'customer', user, orders });
}

async function createOrderPage(req, res) {
  const zones = await Zone.find().sort({ name: 1 });
  renderPage(res, 'create-order', { role: 'customer', user: req.user || {}, zones });
}

async function customerOrdersPage(req, res) {
  const user = req.user || {};
  const customerId = req.user?.id || req.user?._id || req.query.customerId;
  const orders = customerId ? await Order.find({ customer: customerId }).populate('assignedAgent pickupZone dropZone').sort({ createdAt: -1 }) : [];
  renderPage(res, 'orders', { role: 'customer', user, orders });
}

async function customerOrderDetailPage(req, res) {
  if (!req.user) {
    return res.status(401).send('Please log in to view this order');
  }
  const order = await Order.findOne({ _id: req.params.id, customer: req.user.id }).populate('assignedAgent pickupZone dropZone customer');
  if (!order) {
    return res.status(404).send('Order not found');
  }
  renderPage(res, 'order-detail', { role: 'customer', user: req.user, order });
}

async function customerTrackingPage(req, res) {
  if (!req.user) {
    return res.status(401).send('Please log in to view tracking');
  }
  const order = await Order.findOne({ _id: req.params.id, customer: req.user.id }).populate('assignedAgent pickupZone dropZone');
  if (!order) {
    return res.status(404).send('Order not found');
  }
  renderPage(res, 'tracking', { role: 'customer', user: req.user, order });
}

async function customerReschedulePage(req, res) {
  const order = await Order.findById(req.params.id);
  if (!order) {
    return res.status(404).send('Order not found');
  }
  renderPage(res, 'reschedule', { role: 'customer', user: req.user || {}, order });
}

async function agentDashboard(req, res) {
  const user = req.user || {};
  const assignedOrders = req.user ? await Order.find({ assignedAgent: req.user.id }).populate('customer pickupZone dropZone').sort({ createdAt: -1 }) : [];
  renderPage(res, 'agent-dashboard', { role: 'agent', user, orders: assignedOrders });
}

async function adminDashboard(req, res) {
  const [orders, agents, customers, zones] = await Promise.all([
    Order.find().limit(10).sort({ createdAt: -1 }),
    User.find({ role: 'agent' }).limit(20),
    User.find({ role: 'customer' }).limit(20),
    Zone.find().limit(20),
  ]);

  renderPage(res, 'admin-dashboard', { role: 'admin', user: req.user || {}, orders, agents, customers, zones });
}

async function adminOrdersPage(req, res) {
  const orders = await Order.find().populate('customer assignedAgent pickupZone dropZone').sort({ createdAt: -1 });
  renderPage(res, 'admin-orders', { role: 'admin', user: req.user || {}, orders });
}

async function adminAgentsPage(req, res) {
  const agents = await User.find({ role: 'agent' }).populate('assignedZone');
  renderPage(res, 'admin-agents', { role: 'admin', user: req.user || {}, agents });
}

async function adminZonesPage(req, res) {
  const zones = await Zone.find().sort({ name: 1 });
  renderPage(res, 'admin-zones', { role: 'admin', user: req.user || {}, zones });
}

async function adminRatesPage(req, res) {
  const RateCard = require('../models/RateCard');
  const rates = await RateCard.find();
  renderPage(res, 'admin-rates', { role: 'admin', user: req.user || {}, rates });
}

module.exports = {
  loginPage,
  registerPage,
  customerDashboard,
  createOrderPage,
  customerOrdersPage,
  customerOrderDetailPage,
  customerTrackingPage,
  customerReschedulePage,
  agentDashboard,
  adminDashboard,
  adminOrdersPage,
  adminAgentsPage,
  adminZonesPage,
  adminRatesPage,
};
