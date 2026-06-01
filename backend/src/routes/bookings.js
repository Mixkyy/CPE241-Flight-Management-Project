import { Router } from 'express';
import { z } from 'zod';
import { supabase } from '../supabase.js';
import { asyncHandler } from '../lib/asyncHandler.js';
import { unwrap } from '../lib/db.js';
import { validate } from '../lib/validate.js';
import { NotFoundError } from '../lib/errors.js';
import { nextId } from '../lib/genId.js';

const router = Router();

const deriveStatus = (segments) => {
  if (!segments.length) return 'Confirmed';
  return segments.every((s) => s.status === 'Cancelled') ? 'Cancelled' : 'Confirmed';
};

// LIST — aggregates passenger/segment/route info for the table view.
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const rows = unwrap(
      await supabase
        .from('booking')
        .select(
          'bookingno, bookingdate, totalamount, staffid, ' +
            'bookingpassenger(bookingpassengerid, ' +
            'bookingsegment(flightno, status, flight(departureairportcode, destinationairportcode)))'
        )
        .order('bookingdate', { ascending: false })
    );

    const data = rows.map((b) => {
      const links = b.bookingpassenger || [];
      const segments = links.flatMap((l) => l.bookingsegment || []);
      const first = segments[0];
      return {
        no: b.bookingno,
        flightNo: first?.flightno || null,
        passengers: links.length,
        from: first?.flight?.departureairportcode || null,
        to: first?.flight?.destinationairportcode || null,
        segments: segments.length,
        total: Number(b.totalamount || 0),
        booked: b.bookingdate,
        status: deriveStatus(segments),
      };
    });

    res.json({ data });
  })
);

// DETAIL — passengers + itinerary + payment, shaped for the detail page.
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const bookingno = req.params.id;

    const booking = unwrap(
      await supabase
        .from('booking')
        .select('bookingno, bookingdate, totalamount, staffid')
        .eq('bookingno', bookingno)
        .maybeSingle()
    );
    if (!booking) throw new NotFoundError(`booking '${bookingno}' not found.`);

    const links = unwrap(
      await supabase
        .from('bookingpassenger')
        .select(
          'bookingpassengerid, passengerid, passenger(firstname, lastname, passportno), ' +
            'bookingsegment(flightno, seatclassid, seatprice, status, seatnumber, ' +
            'flight(departureairportcode, destinationairportcode, departuredatetime, arrivaldatetime), ' +
            'seatclass(seatclassname))'
        )
        .eq('bookingno', bookingno)
    );

    const passengers = links.map((l) => ({
      name: `${l.passenger?.firstname || ''} ${l.passenger?.lastname || ''}`.trim(),
      passport: l.passenger?.passportno || null,
    }));

    const itinerary = links.flatMap((l) =>
      (l.bookingsegment || []).map((s) => ({
        flight: s.flightno,
        route: `${s.flight?.departureairportcode || ''} – ${s.flight?.destinationairportcode || ''}`,
        departure: s.flight?.departuredatetime || null,
        arrival: s.flight?.arrivaldatetime || null,
        passenger: `${l.passenger?.firstname || ''} ${(l.passenger?.lastname || '')[0] || ''}.`,
        cls: s.seatclass?.seatclassname || s.seatclassid,
        seatNumber: s.seatnumber,
        price: Number(s.seatprice || 0),
        status: s.status,
      }))
    );

    const paymentLine = unwrap(
      await supabase
        .from('paymentline')
        .select('paymentno, amountdue, payment(paymentreference, amountpaid)')
        .eq('bookingno', bookingno)
        .maybeSingle()
    );

    res.json({
      data: {
        no: booking.bookingno,
        status: deriveStatus(itinerary),
        bookedDate: booking.bookingdate,
        passengers,
        itinerary,
        payment: paymentLine
          ? {
              no: paymentLine.paymentno,
              ref: paymentLine.payment?.paymentreference,
              amount: Number(paymentLine.payment?.amountpaid || 0),
            }
          : { no: null, ref: null, amount: Number(booking.totalamount || 0) },
      },
    });
  })
);

// CREATE — staffid defaults to the authenticated user; totalamount starts at 0
// and is recomputed as segments are added.
const createSchema = z.object({
  bookingDate: z.string().optional(),
  couponId: z.string().optional(),
  staffId: z.string().optional(),
});

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const b = validate(createSchema, req.body);
    const bookingno = await nextId('booking', 'bookingno', 'BK', { start: 1001, width: 4 });
    const row = unwrap(
      await supabase
        .from('booking')
        .insert({
          bookingno,
          bookingdate: b.bookingDate || new Date().toISOString(),
          totalamount: 0,
          couponid: b.couponId ?? null,
          staffid: b.staffId || req.user?.id || null,
        })
        .select()
        .single()
    );
    res.status(201).json({ data: { no: row.bookingno, total: Number(row.totalamount || 0) } });
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const rows = unwrap(await supabase.from('booking').delete().eq('bookingno', req.params.id).select());
    if (!rows.length) throw new NotFoundError(`booking '${req.params.id}' not found.`);
    res.json({ data: { no: rows[0].bookingno } });
  })
);

export default router;
