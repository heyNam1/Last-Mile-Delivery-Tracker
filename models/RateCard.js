const mongoose = require('mongoose');

const rateCardSchema = new mongoose.Schema(
  {
    orderType: {
      type: String,
      enum: ['B2B', 'B2C'],
      required: true,
      unique: true,
    },
    intraZoneRate: { type: Number, required: true, min: 0 },
    interZoneRate: { type: Number, required: true, min: 0 },
    codSurcharge: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('RateCard', rateCardSchema);
