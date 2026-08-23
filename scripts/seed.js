require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const { resolveMongoUri } = require('../utils/dbState');

const User = require('../models/User');
const Zone = require('../models/Zone');
const RateCard = require('../models/RateCard');
const Order = require('../models/Order');
const TrackingEvent = require('../models/TrackingEvent');
const Notification = require('../models/Notification');

async function connectToDatabase() {
  const uri = await resolveMongoUri();
  await mongoose.connect(uri);
}

async function seed() {
  await connectToDatabase();

  await Promise.all([
    User.deleteMany({}),
    Zone.deleteMany({}),
    RateCard.deleteMany({}),
    Order.deleteMany({}),
    TrackingEvent.deleteMany({}),
    Notification.deleteMany({}),
  ]);

  const zoneA = await Zone.create({ name: 'Zone A', areas: ['206001', '206002', '206003'], description: 'North region' });
  const zoneB = await Zone.create({ name: 'Zone B', areas: ['208001', '208002', '208003'], description: 'South region' });
  const zoneC = await Zone.create({ name: 'Zone C', areas: ['210001', '210002', '210003'], description: 'East region' });

  const adminPassword = await bcrypt.hash('admin123', 10);
  const customerPassword = await bcrypt.hash('customer123', 10);
  const agentPassword = await bcrypt.hash('agent123', 10);

  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@demo.com',
    password: adminPassword,
    phone: '9999999999',
    role: 'admin',
  });

  const customer = await User.create({
    name: 'Demo Customer',
    email: 'customer@demo.com',
    password: customerPassword,
    phone: '8888888888',
    role: 'customer',
  });

  const agent1 = await User.create({
    name: 'Agent One',
    email: 'agent1@demo.com',
    password: agentPassword,
    phone: '7777777777',
    role: 'agent',
    assignedZone: zoneA._id,
    availability: 'AVAILABLE',
    currentLocation: 'Zone A Hub',
  });

  const agent2 = await User.create({
    name: 'Agent Two',
    email: 'agent2@demo.com',
    password: agentPassword,
    phone: '6666666666',
    role: 'agent',
    assignedZone: zoneB._id,
    availability: 'AVAILABLE',
    currentLocation: 'Zone B Hub',
  });

  const agent3 = await User.create({
    name: 'Agent Three',
    email: 'agent3@demo.com',
    password: agentPassword,
    phone: '5555555555',
    role: 'agent',
    assignedZone: zoneC._id,
    availability: 'UNAVAILABLE',
    currentLocation: 'Zone C Hub',
  });

  await RateCard.create({
    orderType: 'B2B',
    intraZoneRate: 50,
    interZoneRate: 80,
    codSurcharge: 30,
  });

  await RateCard.create({
    orderType: 'B2C',
    intraZoneRate: 60,
    interZoneRate: 100,
    codSurcharge: 35,
  });

  const createdOrder = await Order.create({
    customer: customer._id,
    createdBy: admin._id,
    pickupAddress: '12 Market Road, Zone A',
    dropAddress: '45 River Lane, Zone B',
    pickupPincode: '206001',
    dropPincode: '208001',
    orderType: 'B2B',
    paymentType: 'COD',
    length: 25,
    breadth: 15,
    height: 10,
    actualWeight: 8,
    volumetricWeight: 7.5,
    chargeableWeight: 8,
    pickupZone: zoneA._id,
    dropZone: zoneB._id,
    zoneType: 'INTER',
    baseCharge: 640,
    codSurcharge: 30,
    totalCharge: 670,
    status: 'CREATED',
    assignedAgent: agent2._id,
  });

  await TrackingEvent.create({
    order: createdOrder._id,
    status: 'CREATED',
    actor: customer._id,
    note: 'Initial order created',
  });

  await Notification.create({
    user: customer._id,
    order: createdOrder._id,
    type: 'ORDER_UPDATE',
    message: 'Your order has been created and assigned to Agent Two.',
  });

  console.log('Seed data complete. Demo credentials:');
  console.log('Admin: admin@demo.com / admin123');
  console.log('Customer: customer@demo.com / customer123');
  console.log('Agents: agent1@demo.com / agent123, agent2@demo.com / agent123, agent3@demo.com / agent123');
}

seed()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Seeding failed:', error);
    process.exit(1);
  });
