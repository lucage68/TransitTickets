const mongoose = require('mongoose');

const busSchema = new mongoose.Schema({
  plateNumber: { type: String, required: true, unique: true, trim: true, uppercase: true },
  model: { type: String, required: true, trim: true },
  capacity: { type: Number, required: true, min: 1 },
  driverName: { type: String, required: true, trim: true },
  driverPhone: { type: String, required: true, trim: true },
}, { timestamps: true });

module.exports = mongoose.model('Bus', busSchema);