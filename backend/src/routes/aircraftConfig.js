import { Router } from 'express';
import { z } from 'zod';
import { supabase } from '../supabase.js';
import { asyncHandler } from '../lib/asyncHandler.js';
import { unwrap } from '../lib/db.js';
import { validate } from '../lib/validate.js';
import { LogicError, NotFoundError, ValidationError } from '../lib/errors.js';

const toApi = (r) => ({
  aircraftId: r.aircraftid,
  seatClassId: r.seatclassid,
  capacity: r.capacity,
});

const schema = z.object({
  aircraftId: z.string().min(1),
  seatClassId: z.string().min(1),
  capacity: z.coerce.number().int().positive(),
});

const router = Router();

// SUMMARY — one row per aircraft with total seats and the class codes present.
// Backs the Seat Configuration list view.
router.get(
  '/summary',
  asyncHandler(async (req, res) => {
    let query = supabase
      .from('aircraft')
      .select('aircraftid, aircrafttype(modelname), aircraftseatconfig(capacity, seatclassid)')
      .order('aircraftid', { ascending: true });
    if (req.query.q) query = query.ilike('aircraftid', `%${req.query.q}%`);

    const rows = unwrap(await query);
    const data = rows
      .filter((r) => (r.aircraftseatconfig || []).length > 0)
      .map((r) => {
        const configs = r.aircraftseatconfig || [];
        return {
          no: r.aircraftid,
          model: r.aircrafttype?.modelname || null,
          totalSeats: configs.reduce((sum, c) => sum + Number(c.capacity || 0), 0),
          classes: [...new Set(configs.map((c) => c.seatclassid))].join('/'),
        };
      });
    res.json({ data });
  })
);

// LIST — optionally filtered by ?aircraftId
router.get(
  '/',
  asyncHandler(async (req, res) => {
    let query = supabase.from('aircraftseatconfig').select('*');
    if (req.query.aircraftId) query = query.eq('aircraftid', req.query.aircraftId);
    const rows = unwrap(await query);
    res.json({ data: rows.map(toApi) });
  })
);

// CREATE / UPSERT — enforces sum(capacity) <= aircrafttype.basecapacity
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const b = validate(schema, req.body);

    const aircraft = unwrap(
      await supabase
        .from('aircraft')
        .select('aircrafttypeid')
        .eq('aircraftid', b.aircraftId)
        .maybeSingle()
    );
    if (!aircraft) throw new NotFoundError(`aircraft '${b.aircraftId}' not found.`);

    const type = unwrap(
      await supabase
        .from('aircrafttype')
        .select('basecapacity')
        .eq('aircrafttypeid', aircraft.aircrafttypeid)
        .maybeSingle()
    );

    const existing = unwrap(
      await supabase
        .from('aircraftseatconfig')
        .select('seatclassid, capacity')
        .eq('aircraftid', b.aircraftId)
    );
    const others = existing
      .filter((e) => e.seatclassid !== b.seatClassId)
      .reduce((sum, e) => sum + e.capacity, 0);

    if (type && others + b.capacity > type.basecapacity) {
      throw new LogicError(
        `Total seat capacity (${others + b.capacity}) exceeds the aircraft's base capacity (${type.basecapacity}).`
      );
    }

    const row = unwrap(
      await supabase
        .from('aircraftseatconfig')
        .upsert({ aircraftid: b.aircraftId, seatclassid: b.seatClassId, capacity: b.capacity })
        .select()
        .single()
    );
    res.status(201).json({ data: toApi(row) });
  })
);

// DELETE one class config by composite key (query params)
router.delete(
  '/',
  asyncHandler(async (req, res) => {
    const { aircraftId, seatClassId } = req.query;
    if (!aircraftId || !seatClassId) {
      throw new ValidationError('aircraftId and seatClassId query params are required.');
    }
    const rows = unwrap(
      await supabase
        .from('aircraftseatconfig')
        .delete()
        .eq('aircraftid', aircraftId)
        .eq('seatclassid', seatClassId)
        .select()
    );
    if (!rows.length) throw new NotFoundError('Seat config not found.');
    res.json({ data: toApi(rows[0]) });
  })
);

export default router;
