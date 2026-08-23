const Order = require('../models/Order');
const User = require('../models/User');
const Zone = require('../models/Zone');
const TrackingEvent = require('../models/TrackingEvent');
const Notification = require('../models/Notification');
const { calculateOrderPrice } = require('../services/rateCalculator');
const { autoAssignAgent } = require('../services/agentAssignment');
const { sendEmail } = require('../utils/email');

async function findZoneByPincode(pincode) {
  const zone = await Zone.findOne({ areas: { $in: [String(pincode)] } });
  return zone;
}

async function createTrackingEvent(orderId, status, actorId, note = '') {
  await TrackingEvent.create({
    order: orderId,
    status,
    actor: actorId,
    note,
    timestamp: new Date(),
  });
}

async function createUserNotification(userId, orderId, message) {
  await Notification.create({
    user: userId,
    order: orderId,
    type: 'ORDER_UPDATE',
    message,
  });
}

async function notifyCustomer(order, message) {
  if (!order.customer) return;
  const customer = await User.findById(order.customer);
  if (!customer) return;
  await createUserNotification(customer._id, order._id, message);

  if (customer.email) {
    await sendEmail({
      to: customer.email,
      subject: 'Order Update',
      htmlMessage: `<p>${message}</p>`,
    });
  }
}

async function calculatePrice(req, res) {
  try {
    const { pickupPincode, dropPincode, orderType, paymentType, length, breadth, height, actualWeight } = req.body;

    if (!pickupPincode || !dropPincode || !orderType || !paymentType) {
      return res.status(400).json({ message: 'Pickup and drop pincode, order type and payment type are required' });
    }

    const pickupZone = await findZoneByPincode(pickupPincode);
    const dropZone = await findZoneByPincode(dropPincode);

    if (!pickupZone || !dropZone) {
      return res.status(400).json({ message: 'Pickup or drop zone could not be found for the provided pincode' });
    }

    const quote = await calculateOrderPrice({
      orderType,
      paymentType,
      length,
      breadth,
      height,
      actualWeight,
      pickupZone,
      dropZone,
    });

    return res.json(quote);
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Unable to calculate price' });
  }
}

async function createOrder(req, res) {
  try {
    const {
      pickupAddress,
      dropAddress,
      pickupPincode,
      dropPincode,
      orderType,
      paymentType,
      length,
      breadth,
      height,
      actualWeight,
    } = req.body;

    if (!pickupAddress || !dropAddress || !pickupPincode || !dropPincode) {
      return res.status(400).json({ message: 'Pickup and drop details are required' });
    }

    if (!orderType || !['B2B', 'B2C'].includes(String(orderType).toUpperCase())) {
      return res.status(400).json({ message: 'Order type must be B2B or B2C' });
    }

    if (!paymentType || !['PREPAID', 'COD'].includes(String(paymentType).toUpperCase())) {
      return res.status(400).json({ message: 'Payment type must be PREPAID or COD' });
    }

    const pickupZone = await findZoneByPincode(pickupPincode);
    const dropZone = await findZoneByPincode(dropPincode);

    if (!pickupZone || !dropZone) {
      return res.status(400).json({ message: 'Please enter valid pickup and drop pincodes covered by the configured zones' });
    }

    const quote = await calculateOrderPrice({
      orderType: String(orderType).toUpperCase(),
      paymentType: String(paymentType).toUpperCase(),
      length,
      breadth,
      height,
      actualWeight,
      pickupZone,
      dropZone,
    });

    const newOrder = await Order.create({
      customer: req.user.id,
      createdBy: req.user.id,
      pickupAddress,
      dropAddress,
      pickupPincode,
      dropPincode,
      orderType: String(orderType).toUpperCase(),
      paymentType: String(paymentType).toUpperCase(),
      length: Number(length),
      breadth: Number(breadth),
      height: Number(height),
      actualWeight: Number(actualWeight),
      volumetricWeight: quote.volumetricWeight,
      chargeableWeight: quote.chargeableWeight,
      pickupZone: pickupZone._id,
      dropZone: dropZone._id,
      zoneType: quote.zoneType,
      baseCharge: quote.baseCharge,
      codSurcharge: quote.codSurcharge,
      totalCharge: quote.totalCharge,
      status: 'CREATED',
    });

    await createTrackingEvent(newOrder._id, 'CREATED', req.user.id, 'Order created by customer');
    await createUserNotification(req.user.id, newOrder._id, `Your order ${newOrder._id} has been created and is awaiting pickup.`);

    const populated = await Order.findById(newOrder._id).populate('customer pickupZone dropZone assignedAgent');
    return res.status(201).json({ message: 'Order created successfully', order: populated });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Unable to create order' });
  }
}

async function getOrders(req, res) {
  try {
    let orders;

    if (req.user.role === 'customer') {
      orders = await Order.find({ customer: req.user.id }).populate('customer assignedAgent pickupZone dropZone');
    } else if (req.user.role === 'agent') {
      orders = await Order.find({ assignedAgent: req.user.id }).populate('customer assignedAgent pickupZone dropZone');
    } else {
      orders = await Order.find().populate('customer assignedAgent pickupZone dropZone');
    }

    return res.json(orders);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to fetch orders' });
  }
}

async function getOrderById(req, res) {
  try {
    const order = await Order.findById(req.params.id).populate('customer assignedAgent pickupZone dropZone');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (req.user.role === 'customer' && String(order.customer._id) !== String(req.user.id)) {
      return res.status(403).json({ message: 'You cannot access another customer order' });
    }

    if (req.user.role === 'agent' && String(order.assignedAgent?._id || '') !== String(req.user.id)) {
      return res.status(403).json({ message: 'You are not assigned to this order' });
    }

    return res.json(order);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to fetch order details' });
  }
}

async function updateOrderStatus(req, res) {
  try {
    const { status, note } = req.body;
    const allowedStatuses = ['CREATED', 'PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED', 'FAILED'];

    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({ message: 'Status is invalid' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (req.user.role === 'customer') {
      return res.status(403).json({ message: 'Customers cannot update delivery status' });
    }

    if (req.user.role === 'agent' && String(order.assignedAgent || '') !== String(req.user.id)) {
      return res.status(403).json({ message: 'You can only update orders assigned to you' });
    }

    order.status = status;
    if (status === 'FAILED') {
      order.failedReason = note || 'Delivery failed';
    }
    await order.save();

    await createTrackingEvent(order._id, status, req.user.id, note || `Status updated by ${req.user.role}`);

    const customer = await User.findById(order.customer);
    const message = `Order status updated to ${status}. ${note ? `Note: ${note}` : ''}`;
    if (customer) {
      await createUserNotification(customer._id, order._id, message);
      await sendEmail({
        to: customer.email,
        subject: `Delivery status: ${status}`,
        htmlMessage: `<p>${message}</p>`,
      });
    }

    return res.json({ message: 'Order status updated', order });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to update status' });
  }
}

async function assignAgent(req, res) {
  try {
    const { agentId } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const agent = await User.findById(agentId);
    if (!agent || agent.role !== 'agent') {
      return res.status(400).json({ message: 'Invalid agent selected' });
    }

    order.assignedAgent = agent._id;
    await order.save();
    await createTrackingEvent(order._id, order.status, req.user.id, `Assigned to ${agent.name}`);

    return res.json({ message: 'Agent assigned successfully', order });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to assign agent' });
  }
}

async function autoAssignOrder(req, res) {
  try {
    const order = await Order.findById(req.params.id).populate('pickupZone');
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const availableAgents = await User.find({
      role: 'agent',
      availability: 'AVAILABLE',
      isActive: true,
    }).populate('assignedZone');

    const assignedAgent = await autoAssignAgent(order, availableAgents);
    if (!assignedAgent) {
      return res.status(400).json({ message: 'No available agent can be assigned right now' });
    }

    order.assignedAgent = assignedAgent._id;
    await order.save();
    await createTrackingEvent(order._id, order.status, req.user.id, `Auto-assigned to ${assignedAgent.name}`);

    return res.json({ message: 'Order auto-assigned', assignedAgent });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to auto assign agent' });
  }
}

async function rescheduleOrder(req, res) {
  try {
    const { rescheduleDate, note } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (req.user.role !== 'admin' && String(order.customer) !== String(req.user.id)) {
      return res.status(403).json({ message: 'You cannot reschedule this order' });
    }

    if (!rescheduleDate) {
      return res.status(400).json({ message: 'A reschedule date is required' });
    }

    order.rescheduleDate = new Date(rescheduleDate);
    order.status = 'CREATED';
    await order.save();

    await createTrackingEvent(order._id, 'CREATED', req.user.id, `Rescheduled: ${note || 'Customer requested a new delivery date'} - ${new Date(rescheduleDate).toISOString().slice(0, 10)}`);

    const customer = await User.findById(order.customer);
    if (customer) {
      await createUserNotification(customer._id, order._id, `Your delivery has been rescheduled for ${new Date(rescheduleDate).toDateString()}.`);
    }

    return res.json({ message: 'Order rescheduled successfully', order });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to reschedule order' });
  }
}

module.exports = {
  calculatePrice,
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
  assignAgent,
  autoAssignOrder,
  rescheduleOrder,
};
