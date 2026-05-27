const mongoose = require('mongoose');

const passengerSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true },
  phoneNumber: { type: String, required: true, trim: true },
}, { timestamps: true });

module.exports = mongoose.model('Passenger', passengerSchema);