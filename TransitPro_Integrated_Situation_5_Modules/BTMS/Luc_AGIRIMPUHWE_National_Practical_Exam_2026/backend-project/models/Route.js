const mongoose = require('mongoose');

const routeSchema = new mongoose.Schema({
  routeCode: { type: String, required: true, unique: true, trim: true, uppercase: true },
  departure: { type: String, required: true, trim: true },
  destination: { type: String, required: true, trim: true },
  distance: { type: Number, required: true, min: 1 },
  ticketPrice: { type: Number, required: true, min: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Route', routeSchema);