require('dotenv').config();
const express = require('express');
const { connectDB } = require('./config/db');

const app = express();
app.use(express.json());

app.use(require('./routes/ticketRoutes'));
app.use(require('./routes/offerRoutes'));
app.use(require('./routes/bookingRoutes'));

// Unknown route -> JSON 404
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Central error handler: log the real error on the server, send the client a generic message.
app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) {
    return next(err);
  }
  res.status(500).json({ message: 'Internal server error' });
});

const port = process.env.PORT || 4000;

async function start() {
  try {
    await connectDB();
    app.listen(port, () => {
      console.log(`Server is running on port ${port}`);
    });
  } catch (error) {
    console.error('Could not start the server:', error.message);
    process.exit(1);
  }
}

start();

module.exports = app;
