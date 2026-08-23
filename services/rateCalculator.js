const RateCard = require('../models/RateCard');

function roundToTwo(value) {
  return Number(value.toFixed(2));
}

async function calculateOrderPrice({
  orderType,
  paymentType,
  length,
  breadth,
  height,
  actualWeight,
  pickupZone,
  dropZone,
}) {
  if (!orderType || !paymentType || !length || !breadth || !height || !actualWeight) {
    throw new Error('Missing required pricing inputs');
  }

  const volumetricWeight = (Number(length) * Number(breadth) * Number(height)) / 5000;
  const chargeableWeight = Math.max(Number(actualWeight), volumetricWeight);

  const pickupZoneName = pickupZone && pickupZone.name ? pickupZone.name : pickupZone;
  const dropZoneName = dropZone && dropZone.name ? dropZone.name : dropZone;
  const zoneType = pickupZoneName && dropZoneName && pickupZoneName === dropZoneName ? 'INTRA' : 'INTER';

  const rateCard = await RateCard.findOne({ orderType: String(orderType).toUpperCase() });
  if (!rateCard) {
    throw new Error('Rate card is not configured for this order type');
  }

  const ratePerKg = zoneType === 'INTRA' ? rateCard.intraZoneRate : rateCard.interZoneRate;
  const baseCharge = roundToTwo(chargeableWeight * ratePerKg);
  const codSurcharge = paymentType === 'COD' ? Number(rateCard.codSurcharge) : 0;
  const totalCharge = roundToTwo(baseCharge + codSurcharge);

  return {
    actualWeight: roundToTwo(Number(actualWeight)),
    volumetricWeight: roundToTwo(volumetricWeight),
    chargeableWeight: roundToTwo(chargeableWeight),
    pickupZone: pickupZoneName || 'Unknown',
    dropZone: dropZoneName || 'Unknown',
    zoneType,
    baseCharge,
    codSurcharge,
    totalCharge,
  };
}

module.exports = {
  calculateOrderPrice,
};
