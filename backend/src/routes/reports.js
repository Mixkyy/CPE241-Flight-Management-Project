import { Router } from 'express';
import { supabase } from '../supabase.js';
import { asyncHandler } from '../lib/asyncHandler.js';
import { unwrap } from '../lib/db.js';

const router = Router();

// Echo the applied filters back in meta, per the report spec.
const meta = (req, extra = {}) => ({ filters: { ...req.query, ...extra } });

// JS date-range filter on an ISO/date string field.
const inRange = (val, from, to) => {
  if (!val) return true;
  const d = String(val).slice(0, 10);
  if (from && d < String(from).slice(0, 10)) return false;
  if (to && d > String(to).slice(0, 10)) return false;
  return true;
};

const monthKey = (val) => (val ? String(val).slice(0, 7) : 'unknown');
const send = (res, req, data, extra) => res.json({ data, meta: meta(req, extra) });

/* ───────────────── Member 1 — Kawinpob ───────────────── */

// 7.1.1 List of all aircraft types
router.get(
  '/aircraft-types',
  asyncHandler(async (req, res) => {
    const rows = unwrap(await supabase.from('aircrafttype').select('*, aircraft(count)'));
    const data = rows.map((r) => ({
      id: r.aircrafttypeid,
      name: r.modelname,
      baseCapacity: r.basecapacity,
      count: r.aircraft?.[0]?.count ?? 0,
    }));
    send(res, req, data);
  })
);

// 7.1.2 Seat configuration per aircraft
router.get(
  '/seat-config-per-aircraft',
  asyncHandler(async (req, res) => {
    const rows = unwrap(
      await supabase
        .from('aircraftseatconfig')
        .select('aircraftid, capacity, seatclassid, aircraft(aircrafttypeid), seatclass(seatclassname)')
    );
    let data = rows.map((r) => ({
      aircraftId: r.aircraftid,
      typeId: r.aircraft?.aircrafttypeid || null,
      seatClass: r.seatclass?.seatclassname || r.seatclassid,
      capacity: r.capacity,
    }));
    if (req.query.aircraftId) data = data.filter((d) => d.aircraftId === req.query.aircraftId);
    data.sort((a, b) => a.aircraftId.localeCompare(b.aircraftId) || b.capacity - a.capacity);
    send(res, req, data);
  })
);

// 7.1.3 Average seating capacity per aircraft type (analysis)
router.get(
  '/avg-capacity-per-type',
  asyncHandler(async (req, res) => {
    const configs = unwrap(
      await supabase.from('aircraftseatconfig').select('aircraftid, capacity, aircraft(aircrafttypeid, status)')
    );
    const byAircraft = {};
    for (const c of configs) {
      const type = c.aircraft?.aircrafttypeid;
      const status = c.aircraft?.status;
      if (!type) continue;
      if (req.query.status === 'Active' && status !== 'Active') continue;
      byAircraft[c.aircraftid] = byAircraft[c.aircraftid] || { type, total: 0 };
      byAircraft[c.aircraftid].total += c.capacity;
    }
    const byType = {};
    for (const { type, total } of Object.values(byAircraft)) {
      byType[type] = byType[type] || { type, sum: 0, n: 0 };
      byType[type].sum += total;
      byType[type].n += 1;
    }
    const data = Object.values(byType)
      .map((t) => ({ typeId: t.type, avgCapacity: Math.round(t.sum / t.n), aircraftCount: t.n }))
      .sort((a, b) => b.avgCapacity - a.avgCapacity);
    send(res, req, data, { status: req.query.status || 'Active' });
  })
);

/* ───────────────── Member 2 — Pawarut ───────────────── */

// 7.2.1 Price list by route
router.get(
  '/price-by-route',
  asyncHandler(async (req, res) => {
    const rows = unwrap(
      await supabase
        .from('flightseatprice')
        .select(
          'flightno, baseprice, seatclassid, seatclass(seatclassname), ' +
            'flight(departureairportcode, destinationairportcode, departuredatetime)'
        )
    );
    let data = rows.map((r) => ({
      flightNo: r.flightno,
      route: `${r.flight?.departureairportcode || '?'} → ${r.flight?.destinationairportcode || '?'}`,
      departure: r.flight?.departuredatetime || null,
      seatClass: r.seatclass?.seatclassname || r.seatclassid,
      basePrice: Number(r.baseprice || 0),
    }));
    const { from, to, route } = req.query;
    data = data.filter((d) => inRange(d.departure, from, to));
    if (route && route !== 'ALL') data = data.filter((d) => d.route === route);
    data.sort((a, b) => String(a.departure).localeCompare(String(b.departure)) || a.flightNo.localeCompare(b.flightNo));
    send(res, req, data);
  })
);

// 7.2.2 Airline flight list
router.get(
  '/flights-by-route',
  asyncHandler(async (req, res) => {
    let query = supabase
      .from('flight')
      .select('flightno, departureairportcode, destinationairportcode, departuredatetime, arrivaldatetime, flightstatus');
    const { from, to, status } = req.query;
    if (from) query = query.gte('departuredatetime', from);
    if (to) query = query.lte('departuredatetime', to);
    if (status && status !== 'ALL') query = query.eq('flightstatus', status);
    query = query.order('departuredatetime', { ascending: true });
    const data = unwrap(await query).map((r) => ({
      flightNo: r.flightno,
      route: `${r.departureairportcode} → ${r.destinationairportcode}`,
      departure: r.departuredatetime,
      arrival: r.arrivaldatetime,
      status: r.flightstatus,
    }));
    send(res, req, data);
  })
);

// 7.2.3 Revenue per route (analysis, confirmed only)
router.get(
  '/revenue-per-route',
  asyncHandler(async (req, res) => {
    const rows = unwrap(
      await supabase
        .from('bookingsegment')
        .select('seatprice, status, flightno, flight(departureairportcode, destinationairportcode, departuredatetime)')
    );
    const { from, to } = req.query;
    const byRoute = {};
    for (const r of rows) {
      if (r.status === 'Cancelled') continue;
      if (!inRange(r.flight?.departuredatetime, from, to)) continue;
      const route = `${r.flight?.departureairportcode || '?'} → ${r.flight?.destinationairportcode || '?'}`;
      byRoute[route] = (byRoute[route] || 0) + Number(r.seatprice || 0);
    }
    const data = Object.entries(byRoute)
      .map(([route, revenue]) => ({ route, revenue }))
      .sort((a, b) => b.revenue - a.revenue);
    send(res, req, data, { bookingStatus: 'Confirmed' });
  })
);

/* ───────────────── Member 3 — Panyakorn ───────────────── */

// 7.3.1 Booking list by date
router.get(
  '/bookings-by-date',
  asyncHandler(async (req, res) => {
    let query = supabase.from('booking').select('bookingno, bookingdate, totalamount, staffid');
    const { from, to, staffId } = req.query;
    if (from) query = query.gte('bookingdate', from);
    if (to) query = query.lte('bookingdate', to);
    if (staffId && staffId !== 'ALL') query = query.eq('staffid', staffId);
    query = query.order('bookingdate', { ascending: false });
    const data = unwrap(await query).map((r) => ({
      bookingNo: r.bookingno,
      bookingDate: r.bookingdate,
      total: Number(r.totalamount || 0),
      staffId: r.staffid,
    }));
    send(res, req, data);
  })
);

// 7.3.2 Booking detail per booking number (min amount filter)
router.get(
  '/booking-detail',
  asyncHandler(async (req, res) => {
    const min = Number(req.query.minAmount || 0);
    let query = supabase.from('booking').select('bookingno, bookingdate, totalamount, staffid');
    const { from, to } = req.query;
    if (from) query = query.gte('bookingdate', from);
    if (to) query = query.lte('bookingdate', to);
    if (min) query = query.gt('totalamount', min);
    query = query.order('bookingdate', { ascending: true });
    const data = unwrap(await query).map((r) => ({
      bookingNo: r.bookingno,
      bookingDate: r.bookingdate,
      total: Number(r.totalamount || 0),
      staffId: r.staffid,
    }));
    send(res, req, data, { minAmount: min });
  })
);

// 7.3.3 Total bookings per month (analysis)
router.get(
  '/bookings-per-month',
  asyncHandler(async (req, res) => {
    const rows = unwrap(await supabase.from('booking').select('bookingdate'));
    const { from, to } = req.query;
    const byMonth = {};
    for (const r of rows) {
      if (!inRange(r.bookingdate, from, to)) continue;
      const m = monthKey(r.bookingdate);
      byMonth[m] = (byMonth[m] || 0) + 1;
    }
    const data = Object.entries(byMonth)
      .map(([month, count]) => ({ month, count }))
      .sort((a, b) => a.month.localeCompare(b.month));
    send(res, req, data);
  })
);

/* ───────────────── Member 4 — Ivan ───────────────── */

// 7.4.1 Daily flight schedule board
router.get(
  '/daily-schedule',
  asyncHandler(async (req, res) => {
    let query = supabase
      .from('flight')
      .select('flightno, departureairportcode, destinationairportcode, departuredatetime, arrivaldatetime, flightstatus');
    const { from, to, status } = req.query;
    if (from) query = query.gte('departuredatetime', from);
    if (to) query = query.lte('departuredatetime', to);
    if (status && status !== 'ALL') query = query.eq('flightstatus', status);
    query = query.order('departuredatetime', { ascending: true });
    const data = unwrap(await query).map((r) => ({
      flightNo: r.flightno,
      from: r.departureairportcode,
      to: r.destinationairportcode,
      departure: r.departuredatetime,
      arrival: r.arrivaldatetime,
      status: r.flightstatus,
    }));
    send(res, req, data);
  })
);

// 7.4.2 Flight schedules by date (origin/destination)
router.get(
  '/schedules-by-date',
  asyncHandler(async (req, res) => {
    let query = supabase
      .from('flight')
      .select('flightno, departureairportcode, destinationairportcode, departuredatetime, arrivaldatetime');
    const { from, to, origin, destination } = req.query;
    if (from) query = query.gte('departuredatetime', from);
    if (to) query = query.lte('departuredatetime', to);
    if (origin && origin !== 'ALL') query = query.eq('departureairportcode', origin);
    if (destination && destination !== 'ALL') query = query.eq('destinationairportcode', destination);
    query = query.order('departuredatetime', { ascending: true });
    const data = unwrap(await query).map((r) => ({
      flightNo: r.flightno,
      from: r.departureairportcode,
      to: r.destinationairportcode,
      departure: r.departuredatetime,
      arrival: r.arrivaldatetime,
    }));
    send(res, req, data);
  })
);

// 7.4.3 Monthly flight frequency by route (analysis)
router.get(
  '/monthly-frequency-by-route',
  asyncHandler(async (req, res) => {
    const rows = unwrap(
      await supabase.from('flight').select('departureairportcode, destinationairportcode, departuredatetime')
    );
    const { from, to } = req.query;
    const byKey = {};
    for (const r of rows) {
      if (!inRange(r.departuredatetime, from, to)) continue;
      const route = `${r.departureairportcode} → ${r.destinationairportcode}`;
      const month = monthKey(r.departuredatetime);
      const key = `${route}|${month}`;
      byKey[key] = byKey[key] || { route, month, count: 0 };
      byKey[key].count += 1;
    }
    const data = Object.values(byKey).sort((a, b) => b.count - a.count);
    send(res, req, data);
  })
);

/* ───────────────── Member 5 — Korapin ───────────────── */

// 7.5.1 Payments by date
router.get(
  '/payments-by-date',
  asyncHandler(async (req, res) => {
    let query = supabase
      .from('payment')
      .select('paymentno, paymentdate, amountpaid, paymentreference, methodid, paymentmethod(methodname)');
    const { from, to, methodId } = req.query;
    if (from) query = query.gte('paymentdate', from);
    if (to) query = query.lte('paymentdate', to);
    if (methodId && methodId !== 'ALL') query = query.eq('methodid', methodId);
    query = query.order('paymentdate', { ascending: false });
    const data = unwrap(await query).map((r) => ({
      paymentNo: r.paymentno,
      date: r.paymentdate,
      amount: Number(r.amountpaid || 0),
      reference: r.paymentreference,
      method: r.paymentmethod?.methodname || r.methodid,
    }));
    send(res, req, data);
  })
);

// 7.5.2 Payment detail per booking
router.get(
  '/payment-detail',
  asyncHandler(async (req, res) => {
    let query = supabase
      .from('paymentline')
      .select('paymentno, bookingno, amountdue, payment(paymentreference, paymentdate, amountpaid, methodid)');
    if (req.query.bookingNo && req.query.bookingNo !== 'ALL') query = query.eq('bookingno', req.query.bookingNo);
    let data = unwrap(await query).map((r) => ({
      bookingNo: r.bookingno,
      paymentNo: r.paymentno,
      amountDue: Number(r.amountdue || 0),
      reference: r.payment?.paymentreference || null,
      date: r.payment?.paymentdate || null,
    }));
    const { from, to } = req.query;
    data = data.filter((d) => inRange(d.date, from, to)).sort((a, b) => a.bookingNo.localeCompare(b.bookingNo));
    send(res, req, data);
  })
);

// 7.5.3 Monthly payment revenue (analysis)
router.get(
  '/monthly-payment-revenue',
  asyncHandler(async (req, res) => {
    const rows = unwrap(await supabase.from('payment').select('paymentdate, amountpaid'));
    const { from, to } = req.query;
    const byMonth = {};
    for (const r of rows) {
      if (!inRange(r.paymentdate, from, to)) continue;
      const m = monthKey(r.paymentdate);
      byMonth[m] = (byMonth[m] || 0) + Number(r.amountpaid || 0);
    }
    const data = Object.entries(byMonth)
      .map(([month, revenue]) => ({ month, revenue }))
      .sort((a, b) => a.month.localeCompare(b.month));
    send(res, req, data);
  })
);

/* ───────────────── Member 6 — Phureeruch ───────────────── */

// 7.6.1 Passenger manifest & check-in list
router.get(
  '/passenger-manifest',
  asyncHandler(async (req, res) => {
    const rows = unwrap(
      await supabase
        .from('checkin')
        .select(
          'checkinid, checkintime, boardingsequence, status, ' +
            'bookingsegment(flightno, seatnumber, bookingpassenger(passenger(firstname, lastname, passportno)))'
        )
    );
    let data = rows.map((r) => {
      const seg = r.bookingsegment;
      const p = seg?.bookingpassenger?.passenger;
      return {
        flightNo: seg?.flightno || null,
        passenger: p ? `${p.firstname} ${p.lastname}` : null,
        passport: p?.passportno || null,
        seatNumber: seg?.seatnumber || null,
        checkInTime: r.checkintime,
        boardingSequence: r.boardingsequence,
        status: r.status,
      };
    });
    if (req.query.flightNo && req.query.flightNo !== 'ALL') {
      data = data.filter((d) => d.flightNo === req.query.flightNo);
    }
    data.sort(
      (a, b) =>
        String(a.flightNo).localeCompare(String(b.flightNo)) ||
        String(a.checkInTime).localeCompare(String(b.checkInTime))
    );
    send(res, req, data);
  })
);

// 7.6.2 Seat assignment list
router.get(
  '/seat-assignment-list',
  asyncHandler(async (req, res) => {
    const rows = unwrap(
      await supabase
        .from('bookingsegment')
        .select('flightno, seatnumber, seatclassid, status, seatclass(seatclassname), flight(departuredatetime)')
    );
    let data = rows
      .filter((r) => r.seatnumber)
      .map((r) => ({
        flightNo: r.flightno,
        departure: r.flight?.departuredatetime || null,
        seatClass: r.seatclass?.seatclassname || r.seatclassid,
        seatNumber: r.seatnumber,
        status: r.status,
      }));
    if (req.query.seatClassId && req.query.seatClassId !== 'ALL') {
      data = data.filter((d) => d.seatClass === req.query.seatClassId);
    }
    data.sort(
      (a, b) =>
        String(a.departure).localeCompare(String(b.departure)) ||
        a.flightNo.localeCompare(b.flightNo) ||
        String(a.seatNumber).localeCompare(String(b.seatNumber))
    );
    send(res, req, data);
  })
);

// 7.6.3 Passenger count per flight (analysis)
router.get(
  '/passenger-count-per-flight',
  asyncHandler(async (req, res) => {
    const rows = unwrap(await supabase.from('bookingsegment').select('flightno, status'));
    const byFlight = {};
    for (const r of rows) {
      if (r.status === 'Cancelled') continue;
      byFlight[r.flightno] = (byFlight[r.flightno] || 0) + 1;
    }
    const data = Object.entries(byFlight)
      .map(([flightNo, passengers]) => ({ flightNo, passengers }))
      .sort((a, b) => b.passengers - a.passengers);
    send(res, req, data);
  })
);

export default router;
