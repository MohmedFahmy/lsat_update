require('dotenv').config();
const { MongoClient } = require('mongodb');

const uri = process.env.MONGO_URI;
const dbName = process.env.DB_NAME || 'tantaStation';

if (!uri) {
  console.error('MONGO_URI is not set. Copy .env.example to .env and put your connection string there.');
  process.exit(1);
}

async function insertSampleData() {
  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db(dbName);

    const ticketsData = [
      {
        departure: 'tanta',
        arrival: 'Alexandria',
        price: 200,
        time: '08:00 AM',
        trainClass: 'First Class',
        date: '2025-05-10',
        offer: false
      },
      {
        departure: 'Tanta',
        arrival: 'Cairo',
        price: 120,
        time: '09:30 AM',
        trainClass: 'Second Class',
        date: '2025-05-10',
        offer: true
      }
    ];

    const ticketInsertResult = await db.collection('tickets').insertMany(ticketsData);
    console.log('✅ Inserted tickets');

    // ticketId is stored as a string, the same way POST /bookings stores it.
    const insertedTicketIds = Object.values(ticketInsertResult.insertedIds).map((id) => id.toString());

    const offersData = [
      {
        ticketId: insertedTicketIds[1],
        discountPercentage: 10
      }
    ];
    await db.collection('offers').insertMany(offersData);
    console.log('✅ Inserted offers');

    const fullTicket = ticketsData[0];
    const bookingsData = [
      {
        ticketId: insertedTicketIds[0],
        userNumber: 'USR123',
        seatNumber: 'A12',
        date: '2025-05-10',
        ticketDetails: fullTicket
      }
    ];
    await db.collection('bookings').insertMany(bookingsData);
    console.log('✅ Inserted bookings');

  } catch (err) {
    console.error('❌ Error inserting data:', err.message);
    process.exitCode = 1;
  } finally {
    await client.close();
  }
}

insertSampleData();
