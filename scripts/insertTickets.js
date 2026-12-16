require('dotenv').config();
const { MongoClient } = require('mongodb');

const uri = process.env.MONGO_URI;
const dbName = process.env.DB_NAME || 'tantaStation';

if (!uri) {
  console.error('MONGO_URI is not set. Copy .env.example to .env and put your connection string there.');
  process.exit(1);
}

async function insertTicket() {
  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db(dbName);

    const ticketsData = [
        {
          departure: 'tanta',
          arrival: 'Matrouh',
          price: 220,
          time: '11:00 PM',
          trainClass: 'First Class',
          date: '2025-08-10',
          offer: true
        },
        {
            departure: 'tanta',
            arrival: 'Matrouh',
            price: 180,
            time: '11:20 PM',
            trainClass: 'Second Class',
            date: '2025-08-10',
            offer: false
          },
        {
          departure: 'Tanta',
          arrival: 'Matrouh',
          price: 100,
          time: '11:40 PM',
          trainClass: 'Economy Class',
          date: '2025-08-10',
          offer: false
        }
      ];

      await db.collection('tickets').insertMany(ticketsData);
      console.log('✅ Inserted tickets');

  } catch (err) {
    console.error('❌ Error inserting ticket:', err.message);
    process.exitCode = 1;
  } finally {
    await client.close();
  }
}

insertTicket();
