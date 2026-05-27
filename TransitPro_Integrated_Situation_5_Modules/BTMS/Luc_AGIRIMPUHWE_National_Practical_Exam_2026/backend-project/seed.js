require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Bus = require('./models/Bus');
const Route = require('./models/Route');
const Trip = require('./models/Trip');
const Passenger = require('./models/Passenger');
const Ticket = require('./models/Ticket');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Clear existing demo data
    await Promise.all([
      Ticket.deleteMany({}),
      Trip.deleteMany({}),
      Passenger.deleteMany({}),
      Route.deleteMany({}),
      Bus.deleteMany({}),
    ]);
    console.log('Cleared existing data');

    // Create admin user if not exists
    const existingUser = await User.findOne({ username: 'admin' });
    if (!existingUser) {
      await User.create({ username: 'admin', password: 'Admin@1234', resetCode: 'RESET123' });
      console.log('Admin user created');
    } else {
      console.log('Admin user already exists');
    }

    // Buses
    const buses = await Bus.create([
      { plateNumber: 'RAB 001A', model: 'Toyota Hiace', capacity: 30, driverName: 'Jean Pierre', driverPhone: '0788123456' },
      { plateNumber: 'RAB 002B', model: 'Isuzu NQR', capacity: 50, driverName: 'Emmanuel Habimana', driverPhone: '0788234567' },
      { plateNumber: 'RAB 003C', model: 'Scania K410', capacity: 60, driverName: 'Patrick Mugisha', driverPhone: '0788345678' },
      { plateNumber: 'RAB 004D', model: 'Toyota Coaster', capacity: 25, driverName: 'David Niyonzima', driverPhone: '0788456789' },
    ]);
    console.log(`Created ${buses.length} buses`);

    // Routes
    const routes = await Route.create([
      { routeCode: 'KGL-HYE', departure: 'Kigali', destination: 'Huye', distance: 160, ticketPrice: 5000 },
      { routeCode: 'KGL-MUS', departure: 'Kigali', destination: 'Musanze', distance: 130, ticketPrice: 4000 },
      { routeCode: 'KGL-RUS', departure: 'Kigali', destination: 'Rusizi', distance: 280, ticketPrice: 8000 },
      { routeCode: 'KGL-RWZ', departure: 'Kigali', destination: 'Rwamagana', distance: 60, ticketPrice: 2000 },
      { routeCode: 'KGL-NYG', departure: 'Kigali', destination: 'Nyagatare', distance: 200, ticketPrice: 6000 },
    ]);
    console.log(`Created ${routes.length} routes`);

    // Passengers
    const passengers = await Passenger.create([
      { fullName: 'Alice Uwimana', phoneNumber: '0788567890' },
      { fullName: 'Bob Nshimiyimana', phoneNumber: '0788678901' },
      { fullName: 'Claire Mukamana', phoneNumber: '0788789012' },
      { fullName: 'Daniel Habiyambere', phoneNumber: '0788890123' },
      { fullName: 'Eve Nyiraneza', phoneNumber: '0788901234' },
      { fullName: 'Frank Rwema', phoneNumber: '0789012345' },
    ]);
    console.log(`Created ${passengers.length} passengers`);

    // Trips
    const today = new Date();
    const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfter = new Date(today); dayAfter.setDate(dayAfter.getDate() + 2);

    const trips = await Trip.create([
      { bus: buses[0]._id, route: routes[0]._id, tripDate: today, departureTime: '06:00', availableSeats: buses[0].capacity },
      { bus: buses[1]._id, route: routes[1]._id, tripDate: today, departureTime: '07:30', availableSeats: buses[1].capacity },
      { bus: buses[2]._id, route: routes[2]._id, tripDate: today, departureTime: '08:00', availableSeats: buses[2].capacity },
      { bus: buses[3]._id, route: routes[3]._id, tripDate: tomorrow, departureTime: '09:00', availableSeats: buses[3].capacity },
      { bus: buses[0]._id, route: routes[4]._id, tripDate: tomorrow, departureTime: '10:00', availableSeats: buses[0].capacity },
      { bus: buses[1]._id, route: routes[0]._id, tripDate: dayAfter, departureTime: '06:30', availableSeats: buses[1].capacity },
    ]);
    console.log(`Created ${trips.length} trips`);

    // Tickets
    const tickets = await Ticket.create([
      { trip: trips[0]._id, passenger: passengers[0]._id, seatNumber: 1, amountPaid: 5000, ticketPrice: 5000, bookingDate: today, paymentDate: today },
      { trip: trips[0]._id, passenger: passengers[1]._id, seatNumber: 2, amountPaid: 2500, ticketPrice: 5000, bookingDate: today, paymentDate: today },
      { trip: trips[1]._id, passenger: passengers[2]._id, seatNumber: 5, amountPaid: 4000, ticketPrice: 4000, bookingDate: today, paymentDate: today },
      { trip: trips[1]._id, passenger: passengers[3]._id, seatNumber: 6, amountPaid: 0, ticketPrice: 4000, bookingDate: today },
      { trip: trips[2]._id, passenger: passengers[4]._id, seatNumber: 10, amountPaid: 8000, ticketPrice: 8000, bookingDate: today, paymentDate: today },
      { trip: trips[2]._id, passenger: passengers[5]._id, seatNumber: 11, amountPaid: 4000, ticketPrice: 8000, bookingDate: today, paymentDate: today },
    ]);
    console.log(`Created ${tickets.length} tickets`);

    // Update available seats for trips that have tickets
    await Trip.findByIdAndUpdate(trips[0]._id, { $inc: { availableSeats: -2 } });
    await Trip.findByIdAndUpdate(trips[1]._id, { $inc: { availableSeats: -2 } });
    await Trip.findByIdAndUpdate(trips[2]._id, { $inc: { availableSeats: -2 } });

    console.log('\n========================================');
    console.log('  Seed completed successfully!');
    console.log('========================================');
    console.log('  Username  : admin');
    console.log('  Password  : Admin@1234');
    console.log('  ResetCode : RESET123');
    console.log('========================================');
    console.log('  Buses     : 4');
    console.log('  Routes    : 5');
    console.log('  Passengers: 6');
    console.log('  Trips     : 6');
    console.log('  Tickets   : 6');
    console.log('========================================');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
};

seed();
