// Per-resource API modules.
//
// Reads respect USE_MOCK so the UI can be developed without the backend.
// Writes always hit the real backend — wiring forms only makes sense live.
import * as mock from './mockData.js';
import client from './client.js';

const USE_MOCK = false;

const ms = (v) => new Promise((res) => setTimeout(() => res(v), 120));
const unwrap = (r) => r.data.data;
const get = async (path, params) => unwrap(await client.get(path, { params }));
const post = async (path, body) => unwrap(await client.post(path, body));
const patch = async (path, body) => unwrap(await client.patch(path, body));
const del = async (path, params) => unwrap(await client.delete(path, { params }));

// ---- flight display helpers (DB stores normalized fields, the board needs display ones) ----
const hhmm = (s) => (s ? String(s).slice(11, 16) || '--:--' : '--:--');
const dayPart = (s) => (s ? String(s).slice(0, 10) : '');
const durLabel = (m) => `${Math.floor((m || 0) / 60)}h ${(m || 0) % 60}m`;
const barFor = (status) =>
  ({ Scheduled: 'blue', Delayed: 'amber', Departed: 'red', Arrived: 'gray' }[status] || 'blue');

const mapFlight = (f) => ({
  ...f,
  route: `${f.from} → ${f.to}`,
  depTime: hhmm(f.departure),
  arrTime: hhmm(f.arrival),
  duration: durLabel(f.duration),
  load: 0.5,
  bar: barFor(f.status),
  overnight: dayPart(f.departure) !== dayPart(f.arrival),
});

export const bookingsApi = {
  list: () => (USE_MOCK ? ms(mock.bookings) : get('/bookings')),
  get: (id) => (USE_MOCK ? ms(mock.bookingDetail) : get(`/bookings/${id}`)),
  create: (body) => post('/bookings', body),
  remove: (id) => del(`/bookings/${id}`),
};

export const flightsApi = {
  list: () => (USE_MOCK ? ms(mock.flights) : get('/flights').then((r) => r.map(mapFlight))),
  search: (params) =>
    USE_MOCK ? ms(mock.flightSearchResults) : get('/flights', params).then((r) => r.map(mapFlight)),
  create: (body) => post('/flights', body),
  update: (no, body) => patch(`/flights/${no}`, body),
  remove: (no) => del(`/flights/${no}`),
};

export const airportsApi = {
  list: () => (USE_MOCK ? ms(mock.airports) : get('/airports')),
  create: (body) => post('/airports', body),
  update: (code, body) => patch(`/airports/${code}`, body),
  remove: (code) => del(`/airports/${code}`),
};

export const aircraftTypesApi = {
  list: () => (USE_MOCK ? ms(mock.aircraftTypes) : get('/aircraft-types')),
  aircraft: (typeId) =>
    USE_MOCK ? ms(mock.aircraftByType[typeId] || []) : get('/aircrafts', { type: typeId }),
  create: (body) => post('/aircraft-types', body),
  update: (id, body) => patch(`/aircraft-types/${id}`, body),
  remove: (id) => del(`/aircraft-types/${id}`),
};

export const aircraftsApi = {
  list: (params) => get('/aircrafts', params),
  create: (body) => post('/aircrafts', body),
  update: (no, body) => patch(`/aircrafts/${no}`, body),
  remove: (no) => del(`/aircrafts/${no}`),
};

export const seatConfigApi = {
  list: () => (USE_MOCK ? ms(mock.seatConfigs) : get('/aircraft-config/summary')),
  breakdown: (no) =>
    USE_MOCK ? ms(mock.seatClassBreakdown[no]) : get('/aircraft-config', { aircraftId: no }),
  create: (body) => post('/aircraft-config', body),
  remove: (aircraftId, seatClassId) => del('/aircraft-config', { aircraftId, seatClassId }),
};

export const passengersApi = {
  list: (params) => (USE_MOCK ? ms(mock.passengers) : get('/passengers', params)),
  get: (id) =>
    USE_MOCK ? ms(mock.passengers.find((p) => p.id === id)) : get(`/passengers/${id}`),
  create: (body) => post('/passengers', body),
  update: (id, body) => patch(`/passengers/${id}`, body),
  remove: (id) => del(`/passengers/${id}`),
  findByPassport: async (passport) => {
    const rows = await get('/passengers', { q: passport });
    return rows.find((p) => p.passport === passport) || null;
  },
};

export const seatClassesApi = {
  list: () => (USE_MOCK ? ms(mock.seatClasses) : get('/seat-classes')),
};

export const paymentMethodsApi = {
  list: () => get('/payment-methods'),
};

export const flightPricesApi = {
  list: (params) => get('/flight-prices', params),
  create: (body) => post('/flight-prices', body),
  remove: (flightNo, seatClassId) => del('/flight-prices', { flightNo, seatClassId }),
};

export const bookingPassengersApi = {
  create: (body) => post('/booking-passengers', body),
};

export const bookingSegmentsApi = {
  create: (body) => post('/booking-segments', body),
};

export const paymentsApi = {
  create: (body) => post('/payments', body),
  update: (no, body) => patch(`/payments/${no}`, body),
};

export const paymentLinesApi = {
  create: (body) => post('/payment-lines', body),
};

// Report card catalog is frontend UI metadata; `run` calls the live backend.
export const reportsApi = {
  list: () => ms(mock.reports),
  run: (key, params) => get(`/reports/${key}`, params),
};
