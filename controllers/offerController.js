const { connectDB } = require('../config/db');
const { collection: offerCol } = require('../models/offerModel');
const { collection: ticketCol } = require('../models/ticketModel');

// Discount used for a ticket that is on offer but has no offer document yet.
const DEFAULT_DISCOUNT_PERCENTAGE = 10;

// GET /offers
// Read-only: a GET must never create data. Tickets without an offer document get the
// default discount in the response; offers are created by scripts/insertSampleData.js.
exports.getOffers = async (req, res, next) => {
  try {
    const db = await connectDB();

    const ticketsWithOffers = await db.collection(ticketCol).find({ offer: true }).toArray();

    if (ticketsWithOffers.length === 0) {
      return res.status(200).json([]);
    }

    const ticketIds = ticketsWithOffers.map((ticket) => ticket._id.toString());
    const offers = await db
      .collection(offerCol)
      .find({ ticketId: { $in: ticketIds } })
      .toArray();

    const discountByTicketId = new Map(offers.map((offer) => [offer.ticketId, offer.discountPercentage]));

    const results = ticketsWithOffers.map((ticket) => {
      const discount = discountByTicketId.get(ticket._id.toString());
      return {
        ticket,
        discountPercentage: discount === undefined ? DEFAULT_DISCOUNT_PERCENTAGE : discount
      };
    });

    res.status(200).json(results);
  } catch (error) {
    next(error);
  }
};
