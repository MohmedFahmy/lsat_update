const { connectDB } = require('../config/db');
const { collection } = require('../models/ticketModel');
const { ObjectId } = require('mongodb');

// GET /tickets
exports.getAllTickets = async (req, res, next) => {
  try {
    const db = await connectDB();
    const tickets = await db.collection(collection).find().toArray();
    res.json(tickets);
  } catch (error) {
    next(error);
  }
};

// GET /tickets/search?departure=...&arrival=...
exports.searchTickets = async (req, res, next) => {
  const { departure, arrival } = req.query;

  if (!departure || !arrival) {
    return res.status(400).json({ message: 'Both departure and arrival stations are required.' });
  }

  try {
    const db = await connectDB();
    const tickets = await db
      .collection(collection)
      .find({ departure: departure, arrival: arrival })
      .toArray();

    if (tickets.length === 0) {
      return res.status(404).json({ message: 'No tickets found for the provided stations.' });
    }

    res.json(tickets);
  } catch (error) {
    next(error);
  }
};

// GET /tickets/:id
exports.getTicketById = async (req, res, next) => {
  const { id } = req.params;

  if (!ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid ticket ID.' });
  }

  try {
    const db = await connectDB();
    const ticket = await db.collection(collection).findOne({ _id: new ObjectId(id) });

    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found.' });
    }

    res.json(ticket);
  } catch (error) {
    next(error);
  }
};
