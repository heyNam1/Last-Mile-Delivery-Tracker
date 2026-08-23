const Order = require('../models/Order');
const User = require('../models/User');
const Zone = require('../models/Zone');

async function getAdminOrders(req, res) {
  try {
    const { status, zone, agent } = req.query;
    const filters = {};

    if (status) filters.status = status;
    if (zone) filters.pickupZone = zone;
    if (agent) filters.assignedAgent = agent;

    const orders = await Order.find(filters)
      .populate('customer assignedAgent pickupZone dropZone')
      .sort({ createdAt: -1 });

    return res.json(orders);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to fetch admin orders' });
  }
}

async function getCustomerList(req, res) {
  try {
    const users = await User.find({ role: 'customer' }).sort({ createdAt: -1 });
    return res.json(users);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to fetch customers' });
  }
}

async function getAdminSummary(req, res) {
  try {
    const [totalOrders, totalCustomers, totalAgents, totalZones] = await Promise.all([
      Order.countDocuments(),
      User.countDocuments({ role: 'customer' }),
      User.countDocuments({ role: 'agent' }),
      Zone.countDocuments(),
    ]);

    return res.json({
      totalOrders,
      totalCustomers,
      totalAgents,
      totalZones,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to fetch admin summary' });
  }
}

module.exports = { getAdminOrders, getCustomerList, getAdminSummary };
