const Ticket = require('../models/Ticket');
const Trip = require('../models/Trip');
const Bus = require('../models/Bus');
const Route = require('../models/Route');
const Passenger = require('../models/Passenger');

exports.getDashboard = async (req, res, next) => {
  try {
    const [totalBuses, totalRoutes, totalTrips, totalPassengers, totalTickets, tickets] = await Promise.all([
      Bus.countDocuments(),
      Route.countDocuments(),
      Trip.countDocuments(),
      Passenger.countDocuments(),
      Ticket.countDocuments(),
      Ticket.find().select('paymentStatus amountPaid'),
    ]);

    const fullyPaid = tickets.filter(t => t.paymentStatus === 'Fully Paid').length;
    const partiallyPaid = tickets.filter(t => t.paymentStatus === 'Partially Paid').length;
    const unpaid = tickets.filter(t => t.paymentStatus === 'Unpaid').length;
    const totalRevenue = tickets.reduce((sum, t) => sum + t.amountPaid, 0);

    const recentTickets = await Ticket.find()
      .populate({ path: 'trip', populate: [{ path: 'bus', select: 'plateNumber' }, { path: 'route', select: 'departure destination' }] })
      .populate('passenger', 'fullName')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      success: true,
      data: {
        totalBuses,
        totalRoutes,
        totalTrips,
        totalPassengers,
        totalTickets,
        fullyPaid,
        partiallyPaid,
        unpaid,
        totalRevenue,
        recentTickets,
      },
    });
  } catch (err) { next(err); }
};

exports.getTicketReport = async (req, res, next) => {
  try {
    const { from, to, plateNumber } = req.query;
    let matchQuery = {};

    if (from || to) {
      matchQuery.bookingDate = {};
      if (from) matchQuery.bookingDate.$gte = new Date(from);
      if (to) {
        const toDate = new Date(to);
        toDate.setHours(23, 59, 59, 999);
        matchQuery.bookingDate.$lte = toDate;
      }
    }

    let tickets = await Ticket.find(matchQuery)
      .populate({
        path: 'trip',
        populate: [
          { path: 'bus', select: 'plateNumber model' },
          { path: 'route', select: 'routeCode departure destination' },
        ],
      })
      .populate('passenger', 'fullName phoneNumber')
      .sort({ bookingDate: -1 });

    if (plateNumber) {
      tickets = tickets.filter(t =>
        t.trip?.bus?.plateNumber?.toLowerCase().includes(plateNumber.toLowerCase())
      );
    }

    const totalAmount = tickets.reduce((sum, t) => sum + t.amountPaid, 0);

    res.json({ success: true, data: tickets, totalAmount });
  } catch (err) { next(err); }
};

exports.getDailySalesReport = async (req, res, next) => {
  try {
    const { from, to } = req.query;
    let matchQuery = {};

    if (from || to) {
      matchQuery.bookingDate = {};
      if (from) matchQuery.bookingDate.$gte = new Date(from);
      if (to) {
        const toDate = new Date(to);
        toDate.setHours(23, 59, 59, 999);
        matchQuery.bookingDate.$lte = toDate;
      }
    }

    const tickets = await Ticket.find(matchQuery)
      .populate({
        path: 'trip',
        populate: [
          { path: 'bus', select: 'plateNumber' },
          { path: 'route', select: 'departure destination routeCode' },
        ],
      })
      .sort({ bookingDate: -1 });

    const totalAmount = tickets.reduce((sum, t) => sum + t.amountPaid, 0);

    res.json({ success: true, data: tickets, totalAmount });
  } catch (err) { next(err); }
};