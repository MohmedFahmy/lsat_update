const { connectDB } = require('../config/db');
const { ObjectId } = require('mongodb');
const { collection } = require('../models/bookingModel');
const { collection: ticketCol } = require('../models/ticketModel');

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// Returns the list of problems with the request body. An empty list means it is valid.
function validateBookingBody(body = {}) {
  const errors = [];
  const { userNumber, ticketId, seatNumber, date } = body || {};

  if (typeof userNumber !== 'string' || userNumber.trim() === '') {
    errors.push('userNumber is required and must be a non-empty string');
  }
  if (typeof ticketId !== 'string' || !ObjectId.isValid(ticketId)) {
    errors.push('ticketId is required and must be a valid MongoDB id');
  }
  if (typeof seatNumber !== 'string' || seatNumber.trim() === '') {
    errors.push('seatNumber is required and must be a non-empty string');
  }
  if (typeof date !== 'string' || !DATE_PATTERN.test(date)) {
    errors.push('date is required and must use the YYYY-MM-DD format');
  }

  return errors;
}

// POST /bookings
exports.bookTicket = async (req, res, next) => {
  const errors = validateBookingBody(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ message: 'Invalid booking request', errors });
  }

  const { userNumber, ticketId, seatNumber, date } = req.body;

  try {
    const db = await connectDB();

    const ticket = await db.collection(ticketCol).findOne({ _id: new ObjectId(ticketId) });
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    // A seat can only be booked once per ticket and date.
    const existingBooking = await db.collection(collection).findOne({ ticketId, seatNumber, date });
    if (existingBooking) {
      return res.status(409).json({ message: 'Seat already booked for this ticket and date' });
    }

    const booking = {
      userNumber: userNumber.trim(),
      ticketId,
      seatNumber: seatNumber.trim(),
      date,
      ticketDetails: ticket
    };

    await db.collection(collection).insertOne(booking);

    res.json({ message: 'Booking successful', booking });
  } catch (error) {
    next(error);
  }
};

// GET /bookings/:userNumber
exports.getUserBookings = async (req, res, next) => {
  const { userNumber } = req.params;

  try {
    const db = await connectDB();
    const bookings = await db.collection(collection).find({ userNumber }).toArray();
    res.json(bookings);
  } catch (error) {
    next(error);
  }
};
