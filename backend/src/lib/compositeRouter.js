import { Router } from 'express';
import { supabase } from '../supabase.js';
import { asyncHandler } from './asyncHandler.js';
import { unwrap } from './db.js';
import { validate } from './validate.js';
import { NotFoundError, ValidationError } from './errors.js';

/**
 * CRUD for tables with a composite primary key. get/update by single :id is not
 * meaningful, so this exposes list (filterable), create (upsert) and delete-by-keys.
 *
 * opts:
 *  - table, toApi, toDb, schema
 *  - keys:    [{ api, db }]            composite key parts (used by DELETE query params)
 *  - filters: { apiParam: dbColumn }   exact-match list filters
 *  - order:   { column, ascending }
 */
export function compositeRouter(opts) {
  const { table, keys, toApi, toDb, schema, filters = {}, order } = opts;
  const router = Router();

  router.get(
    '/',
    asyncHandler(async (req, res) => {
      let query = supabase.from(table).select('*');
      for (const [param, column] of Object.entries(filters)) {
        const val = req.query[param];
        if (val !== undefined && val !== '' && val !== 'ALL') query = query.eq(column, val);
      }
      if (order) query = query.order(order.column, { ascending: order.ascending ?? true });
      res.json({ data: unwrap(await query).map(toApi) });
    })
  );

  router.post(
    '/',
    asyncHandler(async (req, res) => {
      const body = validate(schema, req.body);
      const row = unwrap(await supabase.from(table).upsert(toDb(body)).select().single());
      res.status(201).json({ data: toApi(row) });
    })
  );

  router.delete(
    '/',
    asyncHandler(async (req, res) => {
      let query = supabase.from(table).delete();
      for (const k of keys) {
        const val = req.query[k.api];
        if (!val) {
          throw new ValidationError(
            `${keys.map((x) => x.api).join(' and ')} query params are required.`
          );
        }
        query = query.eq(k.db, val);
      }
      const rows = unwrap(await query.select());
      if (!rows.length) throw new NotFoundError(`${table} entry not found.`);
      res.json({ data: toApi(rows[0]) });
    })
  );

  return router;
}
