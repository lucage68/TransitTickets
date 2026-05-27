const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema({
  trip: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip', required: true },
  passenger: { type: mongoose.Schema.Types.ObjectId, ref: 'Passenger', required: true },
  seatNumber: { type: Number, required: true, min: 1 },
  bookingDate: { type: Date, default: Date.now },
  amountPaid: { type: Number, required: true, min: 0, default: 0 },
  paymentDate: { type: Date },
  ticketPrice: { type: Number, required: true },
  paymentStatus: {
    type: String,
    enum: ['Unpaid', 'Partially Paid', 'Fully Paid'],
    default: 'Unpaid',
  },
}, { timestamps: true });

ticketSchema.pre('save', function (next) {
  if (this.amountPaid === 0) {
    this.paymentStatus = 'Unpaid';
  } else if (this.amountPaid < this.ticketPrice) {
    this.paymentStatus = 'Partially Paid';
  } else {
    this.paymentStatus = 'Fully Paid';
  }
  next();
});

module.exports = mongoose.model('Ticket', ticketSchema);