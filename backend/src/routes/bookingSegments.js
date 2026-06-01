import { Router } from 'express';
import { z } from 'zod';
import { supabase } from '../supabase.js';
import { asyncHandler } from '../lib/asyncHandler.js';
import { unwrap } from '../lib/db.js';
import { validate } from '../lib/validate.js';
import { NotFoundError } from '../lib/errors.js';
import { recomputeBookingTotal, bookingNoForPassengerLink } from '../lib/bookingTotals.js';
import { nextId } from '../lib/genId.js';

const router = Router();

const toApi = (r) => ({
  id: r.bookingsegmentid,
  bookingPassengerId: r.bookingpassengerid,
  flightNo: r.flightno,
  seatClassId: r.seatclassid,
  seatNumber: r.seatnumber,
  seatPrice: Number(r.seatprice || 0),
  status: r.status,
});

const toDb = (b) => ({
  bookingpassengerid: b.bookingPassengerId,
  flightno: b.flightNo,
  seatclassid: b.seatClassId,
  seatnumber: b.seatNumber ?? null,
  seatprice: b.seatPrice,
  status: b.status,
});

const schema = z.object({
  bookingPassengerId: z.string().min(1),
  flightNo: z.string().min(1),
  seatClassId: z.string().min(1),
  seatNumber: z.string().optional(),
  seatPrice: z.coerce.number().nonnegative(),
  status: z.string().min(1),
});

async function recompute(bookingPassengerId) {
  const bookingno = await bookingNoForPassengerLink(bookingPassengerId);
  if (bookingno) await recomputeBookingTotal(bookingno);
}

router.get(
  '/',
  asyncHandler(async (req, res) => {
    let query = supabase.from('bookingsegment').select('*');
    if (req.query.bookingPassengerId) query = query.eq('bookingpassengerid', req.query.bookingPassengerId);
    if (req.query.flightNo) query = query.eq('flightno', req.query.flightNo);
    res.json({ data: unwrap(await query).map(toApi) });
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const row = unwrap(
      await supabase.from('bookingsegment').select('*').eq('bookingsegmentid', req.params.id).maybeSingle()
    );
    if (!row) throw new NotFoundError(`bookingsegment '${req.params.id}' not found.`);
    res.json({ data: toApi(row) });
  })
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const b = validate(schema, req.body);
    const bookingsegmentid = await nextId('bookingsegment', 'bookingsegmentid', 'BS', { start: 1, width: 3 });
    const row = unwrap(
      await supabase.from('bookingsegment').insert({ bookingsegmentid, ...toDb(b) }).select().single()
    );
    await recompute(row.bookingpassengerid);
    res.status(201).json({ data: toApi(row) });
  })
);

const update = asyncHandler(async (req, res) => {
  const b = validate(req.method === 'PATCH' ? schema.partial() : schema, req.body);
  const dbRow = Object.fromEntries(Object.entries(toDb(b)).filter(([, v]) => v !== undefined));
  const row = unwrap(
    await supabase.from('bookingsegment').update(dbRow).eq('bookingsegmentid', req.params.id).select().maybeSingle()
  );
  if (!row) throw new NotFoundError(`bookingsegment '${req.params.id}' not found.`);
  await recompute(row.bookingpassengerid);
  res.json({ data: toApi(row) });
});
router.put('/:id', update);
router.patch('/:id', update);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const rows = unwrap(
      await supabase.from('bookingsegment').delete().eq('bookingsegmentid', req.params.id).select()
    );
    if (!rows.length) throw new NotFoundError(`bookingsegment '${req.params.id}' not found.`);
    await recompute(rows[0].bookingpassengerid);
    res.json({ data: toApi(rows[0]) });
  })
);

export default router;
