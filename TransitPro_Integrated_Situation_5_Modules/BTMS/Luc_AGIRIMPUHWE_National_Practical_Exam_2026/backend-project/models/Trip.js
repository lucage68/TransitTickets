const mongoose = require('mongoose');

const tripSchema = new mongoose.Schema({
  bus: { type: mongoose.Schema.Types.ObjectId, ref: 'Bus', required: true },
  route: { type: mongoose.Schema.Types.ObjectId, ref: 'Route', required: true },
  tripDate: { type: Date, required: true },
  departureTime: { type: String, required: true },
  availableSeats: { type: Number, required: true, min: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Trip', tripSchema);