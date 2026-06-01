import { Router } from 'express';
import { z } from 'zod';
import { supabase } from '../supabase.js';
import { crudRouter } from '../lib/crud.js';
import { asyncHandler } from '../lib/asyncHandler.js';
import { unwrap } from '../lib/db.js';

const toApi = (r) => ({
  id: r.aircrafttypeid,
  name: r.modelname,
  baseCapacity: r.basecapacity,
});

const toDb = (b) => ({
  aircrafttypeid: b.id,
  modelname: b.name,
  basecapacity: b.baseCapacity,
});

const schema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  baseCapacity: z.coerce.number().int().positive(),
});

const router = Router();

// LIST with aircraft count (overrides the factory list).
router.get(
  '/',
  asyncHandler(async (req, res) => {
    let query = supabase
      .from('aircrafttype')
      .select('*, aircraft(count)')
      .order('aircrafttypeid', { ascending: true });

    if (req.query.q) {
      const term = `%${req.query.q}%`;
      query = query.or(`aircrafttypeid.ilike.${term},modelname.ilike.${term}`);
    }

    const rows = unwrap(await query);
    res.json({
      data: rows.map((r) => ({ ...toApi(r), count: r.aircraft?.[0]?.count ?? 0 })),
    });
  })
);

router.use(
  crudRouter({
    table: 'aircrafttype',
    pk: 'aircrafttypeid',
    toApi,
    toDb,
    createSchema: schema,
    order: { column: 'aircrafttypeid', ascending: true },
  })
);

export default router;
