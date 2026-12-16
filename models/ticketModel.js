// ticket model
module.exports = {
    collection: 'tickets',
    schema: {
      departure: String,
      arrival: String,
      price: Number,
      time: String,
      trainClass: String,
      date: String,
      offer: Boolean,
    }
  };
  