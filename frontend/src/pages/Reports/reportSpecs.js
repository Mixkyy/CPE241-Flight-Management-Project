// Config for each of the 18 reports: filter inputs + output columns.
// Backed by GET /api/v1/reports/<key>?<filters>.

const fmtNum = (v) => Number(v || 0).toLocaleString('en-US');
const fmtDate = (v) => (v ? String(v).slice(0, 10) : '');
const fmtDateTime = (v) => (v ? String(v).slice(0, 16).replace('T', ' ') : '');

// Reusable filter shorthand
const FROM = { name: 'from', label: 'From Date', type: 'date' };
const TO = { name: 'to', label: 'To Date', type: 'date' };

const FLIGHT_STATUS = {
  name: 'status', label: 'Flight Status', type: 'select',
  options: ['ALL', 'Scheduled', 'Departed', 'Arrived', 'Delayed', 'Cancelled'],
};

const AIRCRAFT_STATUS = {
  name: 'status', label: 'Aircraft Status', type: 'select',
  options: ['ALL', 'Active', 'Maintenance', 'Inactive'],
};

const SEAT_CLASS_FILTER = {
  name: 'seatClassId', label: 'Seat Class', type: 'select-async', src: 'seatClasses',
  toOption: (c) => ({ value: c.id, label: c.name }),
};

const PAYMENT_METHOD = {
  name: 'methodId', label: 'Payment Method', type: 'select-async', src: 'paymentMethods',
  toOption: (m) => ({ value: m.id, label: m.name }),
};

const AIRPORT_OPT = (name, label) => ({
  name, label, type: 'select-async', src: 'airports',
  toOption: (a) => ({ value: a.code, label: `${a.code} - ${a.city}` }),
});

const SPECS = {
  /* ───────── Member 1 — Kawinpob ───────── */
  'aircraft-types': {
    title: 'Aircraft Types List',
    desc: 'All registered aircraft models, their base capacity, and how many aircraft of each type the airline owns.',
    filters: [],
    columns: [
      { key: 'id', label: 'Type ID' },
      { key: 'name', label: 'Model Name' },
      { key: 'baseCapacity', label: 'Base Capacity', align: 'right', format: fmtNum },
      { key: 'count', label: 'Aircraft Count', align: 'right', format: fmtNum },
    ],
  },

  'seat-config-per-aircraft': {
    title: 'Seat Configuration Per Aircraft',
    desc: 'Breakdown of seat classes and capacities for each registered aircraft.',
    filters: [
      { name: 'aircraftId', label: 'Aircraft ID', type: 'text', placeholder: 'e.g. AC001 (blank = all)' },
    ],
    columns: [
      { key: 'aircraftId', label: 'Aircraft' },
      { key: 'typeId', label: 'Type' },
      { key: 'seatClass', label: 'Seat Class' },
      { key: 'capacity', label: 'Capacity', align: 'right', format: fmtNum },
    ],
  },

  'avg-capacity-per-type': {
    title: 'Average Capacity Per Aircraft Type (analysis)',
    desc: 'Mean seat capacity grouped by aircraft type, showing how each model compares.',
    filters: [AIRCRAFT_STATUS],
    columns: [
      { key: 'typeId', label: 'Type ID' },
      { key: 'aircraftCount', label: 'Aircraft Count', align: 'right', format: fmtNum },
      { key: 'avgCapacity', label: 'Avg. Capacity', align: 'right', format: fmtNum },
    ],
  },

  /* ───────── Member 2 — Pawarut ───────── */
  'price-by-route': {
    title: 'Price List by Route',
    desc: 'Base prices per seat class across all scheduled flights.',
    filters: [FROM, TO],
    columns: [
      { key: 'flightNo', label: 'Flight No.' },
      { key: 'route', label: 'Route' },
      { key: 'departure', label: 'Departure', format: fmtDateTime },
      { key: 'seatClass', label: 'Class' },
      { key: 'basePrice', label: 'Base Price', align: 'right', format: fmtNum },
    ],
  },

  'flights-by-route': {
    title: 'Airline Flight List',
    desc: 'Scheduled flights between specific airports during a date range.',
    filters: [FROM, TO, FLIGHT_STATUS],
    columns: [
      { key: 'flightNo', label: 'Flight No.' },
      { key: 'route', label: 'Route' },
      { key: 'departure', label: 'Departure', format: fmtDateTime },
      { key: 'arrival', label: 'Arrival', format: fmtDateTime },
      { key: 'status', label: 'Status' },
    ],
  },

  'revenue-per-route': {
    title: 'Revenue Per Route (analysis)',
    desc: 'Total confirmed revenue per route over a selected time period.',
    filters: [FROM, TO],
    columns: [
      { key: 'route', label: 'Route' },
      { key: 'revenue', label: 'Revenue', align: 'right', format: fmtNum },
    ],
  },

  /* ───────── Member 3 — Panyakorn ───────── */
  'bookings-by-date': {
    title: 'Booking List by Date',
    desc: 'All reservations made during a specific time period, optionally filtered by staff.',
    filters: [FROM, TO, { name: 'staffId', label: 'Staff ID', type: 'text', placeholder: 'UUID or blank' }],
    columns: [
      { key: 'bookingNo', label: 'Booking No.' },
      { key: 'bookingDate', label: 'Booking Date', format: fmtDateTime },
      { key: 'total', label: 'Total', align: 'right', format: fmtNum },
      { key: 'staffId', label: 'Staff' },
    ],
  },

  'booking-detail': {
    title: 'Booking Detail (by amount)',
    desc: 'Bookings above a minimum total amount within a date range.',
    filters: [FROM, TO, { name: 'minAmount', label: 'Min. Amount', type: 'number', placeholder: '0' }],
    columns: [
      { key: 'bookingNo', label: 'Booking No.' },
      { key: 'bookingDate', label: 'Booking Date', format: fmtDateTime },
      { key: 'total', label: 'Total', align: 'right', format: fmtNum },
      { key: 'staffId', label: 'Staff' },
    ],
  },

  'bookings-per-month': {
    title: 'Total Bookings Per Month (analysis)',
    desc: 'Monthly trend of total passenger reservations.',
    filters: [FROM, TO],
    columns: [
      { key: 'month', label: 'Month' },
      { key: 'count', label: 'Bookings', align: 'right', format: fmtNum },
    ],
  },

  /* ───────── Member 4 — Ivan ───────── */
  'daily-schedule': {
    title: 'Daily Flight Schedule Board',
    desc: 'Real-time overview of departures and arrivals for a selected day.',
    filters: [FROM, TO, FLIGHT_STATUS],
    columns: [
      { key: 'flightNo', label: 'Flight No.' },
      { key: 'from', label: 'From' },
      { key: 'to', label: 'To' },
      { key: 'departure', label: 'Departure', format: fmtDateTime },
      { key: 'arrival', label: 'Arrival', format: fmtDateTime },
      { key: 'status', label: 'Status' },
    ],
  },

  'schedules-by-date': {
    title: 'Flight Schedules by Date',
    desc: 'Planned flights for a date range, filterable by origin and destination.',
    filters: [
      FROM, TO,
      AIRPORT_OPT('origin', 'Origin Airport'),
      AIRPORT_OPT('destination', 'Destination Airport'),
    ],
    columns: [
      { key: 'flightNo', label: 'Flight No.' },
      { key: 'from', label: 'From' },
      { key: 'to', label: 'To' },
      { key: 'departure', label: 'Departure', format: fmtDateTime },
      { key: 'arrival', label: 'Arrival', format: fmtDateTime },
    ],
  },

  'monthly-frequency-by-route': {
    title: 'Monthly Flight Frequency by Route (analysis)',
    desc: 'How often specific routes are flown each month.',
    filters: [FROM, TO],
    columns: [
      { key: 'route', label: 'Route' },
      { key: 'month', label: 'Month' },
      { key: 'count', label: 'Flights', align: 'right', format: fmtNum },
    ],
  },

  /* ───────── Member 5 — Korapin ───────── */
  'payments-by-date': {
    title: 'Payments by Date',
    desc: 'All payments received over a selected period.',
    filters: [FROM, TO, PAYMENT_METHOD],
    columns: [
      { key: 'paymentNo', label: 'Payment No.' },
      { key: 'date', label: 'Date', format: fmtDateTime },
      { key: 'method', label: 'Method' },
      { key: 'reference', label: 'Reference' },
      { key: 'amount', label: 'Amount', align: 'right', format: fmtNum },
    ],
  },

  'payment-detail': {
    title: 'Payment Detail Per Booking',
    desc: 'Payment lines and methods for a specific booking number.',
    filters: [FROM, TO, { name: 'bookingNo', label: 'Booking No.', type: 'text', placeholder: 'e.g. BK1001' }],
    columns: [
      { key: 'bookingNo', label: 'Booking No.' },
      { key: 'paymentNo', label: 'Payment No.' },
      { key: 'reference', label: 'Reference' },
      { key: 'date', label: 'Paid On', format: fmtDateTime },
      { key: 'amountDue', label: 'Amount', align: 'right', format: fmtNum },
    ],
  },

  'monthly-payment-revenue': {
    title: 'Monthly Payment Revenue (analysis)',
    desc: 'Total payments received per month.',
    filters: [FROM, TO],
    columns: [
      { key: 'month', label: 'Month' },
      { key: 'revenue', label: 'Revenue', align: 'right', format: fmtNum },
    ],
  },

  /* ───────── Member 6 — Phureeruch ───────── */
  'passenger-manifest': {
    title: 'Passenger Manifest & Check-In',
    desc: 'Full passenger list with check-in details for a specific flight.',
    filters: [{ name: 'flightNo', label: 'Flight No.', type: 'text', placeholder: 'e.g. TG101' }],
    columns: [
      { key: 'flightNo', label: 'Flight No.' },
      { key: 'passenger', label: 'Passenger' },
      { key: 'passport', label: 'Passport' },
      { key: 'seatNumber', label: 'Seat' },
      { key: 'checkInTime', label: 'Check-In', format: fmtDateTime },
      { key: 'boardingSequence', label: 'Boarding' },
      { key: 'status', label: 'Status' },
    ],
  },

  'seat-assignment-list': {
    title: 'Seat Assignment List',
    desc: 'Assigned seats per passenger across flights.',
    filters: [SEAT_CLASS_FILTER],
    columns: [
      { key: 'flightNo', label: 'Flight No.' },
      { key: 'departure', label: 'Departure', format: fmtDateTime },
      { key: 'seatClass', label: 'Class' },
      { key: 'seatNumber', label: 'Seat' },
      { key: 'status', label: 'Status' },
    ],
  },

  'passenger-count-per-flight': {
    title: 'Passenger Count Per Flight (analysis)',
    desc: 'Confirmed passenger counts across flights, highest first.',
    filters: [],
    columns: [
      { key: 'flightNo', label: 'Flight No.' },
      { key: 'passengers', label: 'Passengers', align: 'right', format: fmtNum },
    ],
  },
};

export function getReportSpec(key) {
  return SPECS[key];
}

export default SPECS;
