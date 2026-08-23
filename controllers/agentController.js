const User = require('../models/User');

async function getAgents(req, res) {
  try {
    const agents = await User.find({ role: 'agent' }).populate('assignedZone');
    return res.json(agents);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to fetch agents' });
  }
}

async function updateAvailability(req, res) {
  try {
    const { availability } = req.body;
    const validStatuses = ['AVAILABLE', 'UNAVAILABLE'];

    if (!availability || !validStatuses.includes(String(availability).toUpperCase())) {
      return res.status(400).json({ message: 'Availability must be AVAILABLE or UNAVAILABLE' });
    }

    const agent = await User.findById(req.params.id);
    if (!agent || agent.role !== 'agent') {
      return res.status(404).json({ message: 'Agent not found' });
    }

    agent.availability = String(availability).toUpperCase();
    await agent.save();
    return res.json({ message: 'Agent availability updated', agent });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to update availability' });
  }
}

async function assignAgentToUser(req, res) {
  try {
    const { zoneId } = req.body;
    const agent = await User.findById(req.params.id);
    if (!agent || agent.role !== 'agent') {
      return res.status(404).json({ message: 'Agent not found' });
    }

    agent.assignedZone = zoneId;
    await agent.save();
    return res.json({ message: 'Zone assigned to agent', agent });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to assign zone to agent' });
  }
}

module.exports = { getAgents, updateAvailability, assignAgentToUser };
