const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    pickupAddress: { type: String, required: true, trim: true },
    dropAddress: { type: String, required: true, trim: true },
    pickupPincode: { type: String, required: true, trim: true },
    dropPincode: { type: String, required: true, trim: true },
    orderType: { type: String, enum: ['B2B', 'B2C'], required: true },
    paymentType: { type: String, enum: ['PREPAID', 'COD'], required: true },
    length: { type: Number, required: true, min: 0.1 },
    breadth: { type: Number, required: true, min: 0.1 },
    height: { type: Number, required: true, min: 0.1 },
    actualWeight: { type: Number, required: true, min: 0.1 },
    volumetricWeight: { type: Number, default: 0 },
    chargeableWeight: { type: Number, default: 0 },
    pickupZone: { type: mongoose.Schema.Types.ObjectId, ref: 'Zone' },
    dropZone: { type: mongoose.Schema.Types.ObjectId, ref: 'Zone' },
    zoneType: { type: String, enum: ['INTRA', 'INTER'], default: 'INTRA' },
    baseCharge: { type: Number, default: 0 },
    codSurcharge: { type: Number, default: 0 },
    totalCharge: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['CREATED', 'PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED', 'FAILED'],
      default: 'CREATED',
    },
    assignedAgent: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    rescheduleDate: { type: Date },
    failedReason: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
