const Trip = require('../models/Trip');
const Bus = require('../models/Bus');

exports.getAll = async (req, res, next) => {
  try {
    const trips = await Trip.find()
      .populate('bus', 'plateNumber model capacity')
      .populate('route', 'routeCode departure destination ticketPrice')
      .sort({ tripDate: -1 });
    res.json({ success: true, data: trips });
  } catch (err) { next(err); }
};

exports.getOne = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id)
      .populate('bus')
      .populate('route');
    if (!trip) return res.status(404).json({ success: false, message: 'Trip not found' });
    res.json({ success: true, data: trip });
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const { bus: busId, route, tripDate, departureTime } = req.body;
    const bus = await Bus.findById(busId);
    if (!bus) return res.status(404).json({ success: false, message: 'Bus not found' });

    const trip = await Trip.create({
      bus: busId,
      route,
      tripDate,
      departureTime,
      availableSeats: bus.capacity,
    });

    const populated = await trip.populate([
      { path: 'bus', select: 'plateNumber model capacity' },
      { path: 'route', select: 'routeCode departure destination ticketPrice' },
    ]);

    res.status(201).json({ success: true, data: populated });
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const trip = await Trip.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('bus', 'plateNumber model capacity')
      .populate('route', 'routeCode departure destination ticketPrice');
    if (!trip) return res.status(404).json({ success: false, message: 'Trip not found' });
    res.json({ success: true, data: trip });
  } catch (err) { next(err); }
};

exports.remove = async (req, res, next) => {
  try {
    const trip = await Trip.findByIdAndDelete(req.params.id);
    if (!trip) return res.status(404).json({ success: false, message: 'Trip not found' });
    res.json({ success: true, message: 'Trip deleted' });
  } catch (err) { next(err); }
};