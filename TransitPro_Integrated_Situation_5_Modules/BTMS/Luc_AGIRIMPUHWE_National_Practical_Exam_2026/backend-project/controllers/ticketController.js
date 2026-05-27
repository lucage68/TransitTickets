const Ticket = require('../models/Ticket');
const Trip = require('../models/Trip');
const Route = require('../models/Route');

exports.getAll = async (req, res, next) => {
  try {
    const tickets = await Ticket.find()
      .populate({ path: 'trip', populate: [{ path: 'bus', select: 'plateNumber model' }, { path: 'route', select: 'routeCode departure destination' }] })
      .populate('passenger', 'fullName phoneNumber')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: tickets });
  } catch (err) { next(err); }
};

exports.getOne = async (req, res, next) => {
  try {
    const ticket = await Ticket.findById(req.params.id)
      .populate({ path: 'trip', populate: [{ path: 'bus' }, { path: 'route' }] })
      .populate('passenger');
    if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found' });
    res.json({ success: true, data: ticket });
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const { trip: tripId, passenger, seatNumber, amountPaid, paymentDate } = req.body;

    const trip = await Trip.findById(tripId).populate('route');
    if (!trip) return res.status(404).json({ success: false, message: 'Trip not found' });

    if (trip.availableSeats <= 0)
      return res.status(400).json({ success: false, message: 'No available seats on this trip' });

    const seatTaken = await Ticket.findOne({ trip: tripId, seatNumber });
    if (seatTaken)
      return res.status(409).json({ success: false, message: `Seat ${seatNumber} is already booked on this trip` });

    const ticket = await Ticket.create({
      trip: tripId,
      passenger,
      seatNumber,
      amountPaid: amountPaid || 0,
      paymentDate,
      ticketPrice: trip.route.ticketPrice,
    });

    trip.availableSeats -= 1;
    await trip.save();

    const populated = await ticket.populate([
      { path: 'trip', populate: [{ path: 'bus', select: 'plateNumber model' }, { path: 'route', select: 'routeCode departure destination' }] },
      { path: 'passenger', select: 'fullName phoneNumber' },
    ]);

    res.status(201).json({ success: true, data: populated });
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const { amountPaid, paymentDate, seatNumber } = req.body;

    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found' });

    if (seatNumber && seatNumber !== ticket.seatNumber) {
      const seatTaken = await Ticket.findOne({ trip: ticket.trip, seatNumber, _id: { $ne: ticket._id } });
      if (seatTaken)
        return res.status(409).json({ success: false, message: `Seat ${seatNumber} is already booked on this trip` });
      ticket.seatNumber = seatNumber;
    }

    if (amountPaid !== undefined) ticket.amountPaid = amountPaid;
    if (paymentDate !== undefined) ticket.paymentDate = paymentDate;

    await ticket.save();

    const populated = await ticket.populate([
      { path: 'trip', populate: [{ path: 'bus', select: 'plateNumber model' }, { path: 'route', select: 'routeCode departure destination' }] },
      { path: 'passenger', select: 'fullName phoneNumber' },
    ]);

    res.json({ success: true, data: populated });
  } catch (err) { next(err); }
};

exports.remove = async (req, res, next) => {
  try {
    const ticket = await Ticket.findByIdAndDelete(req.params.id);
    if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found' });

    await Trip.findByIdAndUpdate(ticket.trip, { $inc: { availableSeats: 1 } });

    res.json({ success: true, message: 'Ticket deleted' });
  } catch (err) { next(err); }
};