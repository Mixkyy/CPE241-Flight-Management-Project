import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import { requireAuth } from './middleware/auth.js';
import { errorHandler, notFound } from './middleware/error.js';

import airports from './routes/airports.js';
import aircraftTypes from './routes/aircraftTypes.js';
import seatClasses from './routes/seatClasses.js';
import paymentMethods from './routes/paymentMethods.js';
import passengers from './routes/passengers.js';
import aircrafts from './routes/aircrafts.js';
import aircraftConfig from './routes/aircraftConfig.js';
import flights from './routes/flights.js';
import flightPrices from './routes/flightPrices.js';
import flightSeats from './routes/flightSeats.js';
import bookings from './routes/bookings.js';
import bookingPassengers from './routes/bookingPassengers.js';
import bookingSegments from './routes/bookingSegments.js';
import payments from './routes/payments.js';
import paymentLines from './routes/paymentLines.js';
import checkIn from './routes/checkIn.js';
import flightChanges from './routes/flightChanges.js';
import reports from './routes/reports.js';

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());

// Health check (public)
app.get('/api/v1/health', (req, res) => {
  res.json({ data: { status: 'ok', time: new Date().toISOString() } });
});

// All resource routes are protected by Supabase JWT verification.
const api = express.Router();
api.use(requireAuth);

api.use('/airports', airports);
api.use('/aircraft-types', aircraftTypes);
api.use('/seat-classes', seatClasses);
api.use('/payment-methods', paymentMethods);
api.use('/passengers', passengers);
api.use('/aircrafts', aircrafts);
api.use('/aircraft-config', aircraftConfig);
api.use('/flights', flights);
api.use('/flight-prices', flightPrices);
api.use('/flight-seats', flightSeats);
api.use('/bookings', bookings);
api.use('/booking-passengers', bookingPassengers);
api.use('/booking-segments', bookingSegments);
api.use('/payments', payments);
api.use('/payment-lines', paymentLines);
api.use('/check-in', checkIn);
api.use('/flight-changes', flightChanges);
api.use('/reports', reports);

app.use('/api/v1', api);

app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Sun and Sky API listening on http://localhost:${PORT}/api/v1`);
});
