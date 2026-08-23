const express = require('express');
const { getZones, createZone, updateZone, deleteZone } = require('../controllers/zoneController');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, getZones);
router.post('/', requireAuth, requireRole('admin'), createZone);
router.put('/:id', requireAuth, requireRole('admin'), updateZone);
router.delete('/:id', requireAuth, requireRole('admin'), deleteZone);

module.exports = router;
