const Passenger = require('../models/Passenger');

exports.getAll = async (req, res, next) => {
  try {
    const passengers = await Passenger.find().sort({ createdAt: -1 });
    res.json({ success: true, data: passengers });
  } catch (err) { next(err); }
};

exports.getOne = async (req, res, next) => {
  try {
    const passenger = await Passenger.findById(req.params.id);
    if (!passenger) return res.status(404).json({ success: false, message: 'Passenger not found' });
    res.json({ success: true, data: passenger });
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const passenger = await Passenger.create(req.body);
    res.status(201).json({ success: true, data: passenger });
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const passenger = await Passenger.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!passenger) return res.status(404).json({ success: false, message: 'Passenger not found' });
    res.json({ success: true, data: passenger });
  } catch (err) { next(err); }
};

exports.remove = async (req, res, next) => {
  try {
    const passenger = await Passenger.findByIdAndDelete(req.params.id);
    if (!passenger) return res.status(404).json({ success: false, message: 'Passenger not found' });
    res.json({ success: true, message: 'Passenger deleted' });
  } catch (err) { next(err); }
};
