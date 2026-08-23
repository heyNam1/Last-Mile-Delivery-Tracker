const express = require('express');
const { getRateCards, createRateCard, updateRateCard } = require('../controllers/rateController');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, getRateCards);
router.post('/', requireAuth, requireRole('admin'), createRateCard);
router.put('/:id', requireAuth, requireRole('admin'), updateRateCard);

module.exports = router;
