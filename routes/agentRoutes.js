const express = require('express');
const { getAgents, updateAvailability, assignAgentToUser } = require('../controllers/agentController');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, getAgents);
router.put('/:id/availability', requireAuth, requireRole('admin', 'agent'), updateAvailability);
router.post('/:id/assign', requireAuth, requireRole('admin'), assignAgentToUser);

module.exports = router;
