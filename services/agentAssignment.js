const Order = require('../models/Order');

async function findBestAvailableAgent({ pickupZoneId, availableAgents }) {
  const candidates = availableAgents.filter((agent) => {
    if (!agent.assignedZone) return false;
    return String(agent.assignedZone) === String(pickupZoneId);
  });

  if (candidates.length === 0) {
    return null;
  }

  const candidateStats = await Promise.all(
    candidates.map(async (agent) => {
      const activeOrders = await Order.countDocuments({
        assignedAgent: agent._id,
        status: { $nin: ['DELIVERED', 'FAILED'] },
      });
      return { agent, activeOrders };
    })
  );

  candidateStats.sort((a, b) => a.activeOrders - b.activeOrders || a.agent.name.localeCompare(b.agent.name));
  return candidateStats[0] ? candidateStats[0].agent : null;
}

async function autoAssignAgent(order, availableAgents) {
  if (!order || !order.pickupZone) {
    return null;
  }

  const agent = await findBestAvailableAgent({
    pickupZoneId: order.pickupZone,
    availableAgents,
  });

  if (agent) {
    return agent;
  }

  return availableAgents[0] || null;
}

module.exports = {
  autoAssignAgent,
};
