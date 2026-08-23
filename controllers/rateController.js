const RateCard = require('../models/RateCard');

async function getRateCards(req, res) {
  try {
    const rates = await RateCard.find().sort({ orderType: 1 });
    return res.json(rates);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to fetch rate cards' });
  }
}

async function createRateCard(req, res) {
  try {
    const { orderType, intraZoneRate, interZoneRate, codSurcharge } = req.body;

    if (!orderType || !['B2B', 'B2C'].includes(String(orderType).toUpperCase())) {
      return res.status(400).json({ message: 'Order type must be B2B or B2C' });
    }

    const rateCard = await RateCard.create({
      orderType: String(orderType).toUpperCase(),
      intraZoneRate: Number(intraZoneRate),
      interZoneRate: Number(interZoneRate),
      codSurcharge: Number(codSurcharge || 0),
    });

    return res.status(201).json({ message: 'Rate card created successfully', rateCard });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to create rate card' });
  }
}

async function updateRateCard(req, res) {
  try {
    const rateCard = await RateCard.findById(req.params.id);
    if (!rateCard) {
      return res.status(404).json({ message: 'Rate card not found' });
    }

    const { intraZoneRate, interZoneRate, codSurcharge } = req.body;
    if (intraZoneRate !== undefined) rateCard.intraZoneRate = Number(intraZoneRate);
    if (interZoneRate !== undefined) rateCard.interZoneRate = Number(interZoneRate);
    if (codSurcharge !== undefined) rateCard.codSurcharge = Number(codSurcharge);

    await rateCard.save();
    return res.json({ message: 'Rate card updated successfully', rateCard });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to update rate card' });
  }
}

module.exports = { getRateCards, createRateCard, updateRateCard };
