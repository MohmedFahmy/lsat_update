# Smart Train Booking API

Backend API for my graduation project: a smart train booking application for Tanta station. It serves the train timetable, the running offers and the seat booking flow to the Flutter client.

Built with **Node.js**, **Express 5** and the official **MongoDB driver** (no ODM), so every query and aggregation is explicit.

## Features

- List every train ticket in the network
- Search tickets by departure and arrival station
- Read a single ticket by its id
- List the tickets that currently have an offer, with the discount percentage
- Book a seat on a ticket for a specific date, with validation and a duplicate-seat check
- List all bookings made by one user
- Centralised error handling: the client always receives JSON, and internal error details stay on the server
- Configuration through environment variables only, with a Render blueprint for deployment

## Tech stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 18+ |
| Framework | Express 5 |
| Database | MongoDB 6 (official `mongodb` driver) |
| Config | dotenv |
| Deployment | Render (`render.yaml`) |

## Architecture

```
HTTP request
   │
   ├── routes/          URL -> controller mapping (ticketRoutes, offerRoutes, bookingRoutes)
   ├── controllers/     request validation, business logic, HTTP status codes
   ├── models/          collection names and document shapes
   └── config/db.js     one MongoClient, created from MONGO_URI
```

`connectDB()` returns the database handle, and every controller gets a collection from it. Errors are passed to the single error handler in `index.js` with `next(error)`, which logs the real cause and answers `500 { "message": "Internal server error" }`.

## Requirements

- Node.js 18 or newer
- npm 9 or newer
- A MongoDB database (MongoDB Atlas free tier works)

## Getting started

```bash
git clone https://github.com/MohmedFahmy/lsat_update.git
cd lsat_update
npm install
cp .env.example .env
```

Fill in `.env`:

| Variable | Required | Description |
|---|---|---|
| `MONGO_URI` | Yes | MongoDB connection string. The API refuses to start without it. |
| `DB_NAME` | No | Database name. Defaults to `tantaStation`. |
| `PORT` | No | HTTP port. Defaults to `4000`. |

Then start the server:

```bash
npm run dev     # nodemon, restarts on file changes
npm start       # plain node
```

```
✅ Connected to MongoDB Successfully
Server is running on port 4000
```

### Seed data

Two scripts fill an empty database with sample tickets, an offer and one booking:

```bash
npm run seed          # scripts/insertSampleData.js
npm run seed:tickets  # scripts/insertTickets.js, extra Matrouh tickets
```

Both scripts read the same `MONGO_URI` from `.env`.

## API reference

Base URL: `http://localhost:4000`. All responses are JSON.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/tickets` | All tickets |
| GET | `/tickets/search?departure=<station>&arrival=<station>` | Tickets for one route |
| GET | `/tickets/:id` | One ticket by id |
| GET | `/offers` | Tickets on offer with their discount percentage |
| POST | `/bookings` | Book a seat |
| GET | `/bookings/:userNumber` | All bookings of one user |

### GET /tickets

```json
[
  {
    "_id": "6813f1c2a1b2c3d4e5f60001",
    "departure": "Tanta",
    "arrival": "Cairo",
    "price": 120,
    "time": "09:30 AM",
    "trainClass": "Second Class",
    "date": "2025-05-10",
    "offer": true
  }
]
```

### GET /tickets/search

Both query parameters are required.

```bash
curl "http://localhost:4000/tickets/search?departure=Tanta&arrival=Cairo"
```

| Status | When |
|---|---|
| 200 | Tickets found |
| 400 | `departure` or `arrival` is missing |
| 404 | No ticket matches the route |

### GET /tickets/:id

| Status | When |
|---|---|
| 200 | Ticket found |
| 400 | The id is not a valid MongoDB ObjectId |
| 404 | No ticket with that id |

### GET /offers

Returns every ticket with `offer: true` together with its discount:

```json
[
  {
    "ticket": {
      "_id": "6813f1c2a1b2c3d4e5f60002",
      "departure": "Tanta",
      "arrival": "Cairo",
      "price": 120,
      "offer": true
    },
    "discountPercentage": 10
  }
]
```

The endpoint is read-only. A ticket on offer that has no offer document yet gets the default discount (10%) in the response; the `offers` collection is written by the seed script, not by a GET.

### POST /bookings

```bash
curl -X POST http://localhost:4000/bookings \
  -H "Content-Type: application/json" \
  -d '{
        "userNumber": "USR123",
        "ticketId": "6813f1c2a1b2c3d4e5f60002",
        "seatNumber": "A12",
        "date": "2025-08-10"
      }'
```

Body:

| Field | Type | Rules |
|---|---|---|
| `userNumber` | string | Required, non-empty |
| `ticketId` | string | Required, must be a valid MongoDB ObjectId of an existing ticket |
| `seatNumber` | string | Required, non-empty |
| `date` | string | Required, `YYYY-MM-DD` |

| Status | When |
|---|---|
| 200 | Booking created |
| 400 | The body is invalid; the response lists every problem in `errors` |
| 404 | The ticket does not exist |
| 409 | That seat is already booked for that ticket and date |

```json
{ "message": "Invalid booking request", "errors": ["date is required and must use the YYYY-MM-DD format"] }
```

### GET /bookings/:userNumber

Returns the bookings of one user as an array of booking documents.

## Data model

| Collection | Fields |
|---|---|
| `tickets` | `departure`, `arrival`, `price`, `time`, `trainClass`, `date`, `offer` |
| `offers` | `ticketId` (string), `discountPercentage` |
| `bookings` | `userNumber`, `ticketId` (string), `seatNumber`, `date`, `ticketDetails` (a copy of the ticket at booking time) |

`ticketId` is stored as a string in `offers` and `bookings`, which is why the API converts it with `new ObjectId(...)` when it looks a ticket up.

## Error format

```json
{ "message": "Ticket not found" }
```

Validation failures add an `errors` array. Unexpected failures always answer `500 { "message": "Internal server error" }`; the stack trace is logged on the server only.

## Deployment

`render.yaml` describes the web service. `MONGO_URI` is declared with `sync: false`, so the connection string is set once in the Render dashboard (Environment tab) and never written to the repository.

## Project structure

```
lsat_update/
├── config/
│   └── db.js                  # MongoClient + connectDB()
├── controllers/
│   ├── bookingController.js   # POST /bookings, GET /bookings/:userNumber
│   ├── offerController.js     # GET /offers
│   └── ticketController.js    # GET /tickets, /tickets/search, /tickets/:id
├── models/                    # collection names and document shapes
├── routes/                    # Express routers
├── scripts/                   # seed scripts
├── .env.example
├── index.js                   # app entry point, error handler, server start
├── render.yaml
└── package.json
```

## Known limitations

- No authentication: the API trusts the `userNumber` the client sends. A production version needs real accounts and a token on the booking endpoints.
- Booking a seat is a read-then-write. Two requests for the same seat at the same moment can both pass the duplicate check; a unique index on `(ticketId, seatNumber, date)` would close that gap.
- The route search compares the station names exactly, so `tanta` and `Tanta` are different values. A case-insensitive search or a stations collection would be the next step.

## Author

Mohamed Fahmy - graduation project, Computer and Control Engineering.
