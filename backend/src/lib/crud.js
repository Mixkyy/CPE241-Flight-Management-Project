import { Router } from 'express';
import { supabase } from '../supabase.js';
import { asyncHandler } from './asyncHandler.js';
import { unwrap } from './db.js';
import { validate } from './validate.js';
import { NotFoundError } from './errors.js';

const identity = (x) => x;

/**
 * Build a standard single-PK CRUD router.
 *
 * options:
 *  - table:        Postgres table name
 *  - pk:           primary-key column
 *  - toApi:        (row) => apiObject     map db row -> response shape
 *  - toDb:         (body) => dbRow        map request body -> db columns
 *  - createSchema: zod schema for POST
 *  - updateSchema: zod schema for PUT/PATCH
 *  - filters:      { apiParam: dbColumn } exact-match query filters
 *  - search:       { param: 'q', columns: ['col1','col2'] } ilike search
 *  - order:        { column, ascending }
 *  - hooks:        { beforeCreate, beforeUpdate, beforeDelete } async ({ body, dbRow, id, req })
 */
export function crudRouter(opts) {
  const {
    table,
    pk,
    toApi = identity,
    toDb = identity,
    createSchema,
    updateSchema,
    filters = {},
    search,
    order,
    hooks = {},
  } = opts;

  const router = Router();

  // LIST
  router.get(
    '/',
    asyncHandler(async (req, res) => {
      let query = supabase.from(table).select('*');

      for (const [param, column] of Object.entries(filters)) {
        const val = req.query[param];
        if (val !== undefined && val !== '' && val !== 'ALL') {
          query = query.eq(column, val);
        }
      }

      if (search && req.query[search.param]) {
        const term = `%${req.query[search.param]}%`;
        query = query.or(search.columns.map((c) => `${c}.ilike.${term}`).join(','));
      }

      if (order) query = query.order(order.column, { ascending: order.ascending ?? true });

      const rows = unwrap(await query);
      res.json({ data: rows.map(toApi) });
    })
  );

  // GET ONE
  router.get(
    '/:id',
    asyncHandler(async (req, res) => {
      const row = unwrap(await supabase.from(table).select('*').eq(pk, req.params.id).maybeSingle());
      if (!row) throw new NotFoundError(`${table} '${req.params.id}' not found.`);
      res.json({ data: toApi(row) });
    })
  );

  // CREATE
  router.post(
    '/',
    asyncHandler(async (req, res) => {
      const body = createSchema ? validate(createSchema, req.body) : req.body;
      let dbRow = toDb(body);
      if (hooks.beforeCreate) dbRow = (await hooks.beforeCreate({ body, dbRow, req })) || dbRow;

      const row = unwrap(await supabase.from(table).insert(dbRow).select().single());
      res.status(201).json({ data: toApi(row) });
    })
  );

  // FULL / PARTIAL UPDATE share one handler
  const update = asyncHandler(async (req, res) => {
    const schema = updateSchema || createSchema;
    const body = schema ? validate(req.method === 'PATCH' ? schema.partial() : schema, req.body) : req.body;
    let dbRow = toDb(body);
    if (hooks.beforeUpdate) dbRow = (await hooks.beforeUpdate({ body, dbRow, id: req.params.id, req })) || dbRow;

    const row = unwrap(
      await supabase.from(table).update(dbRow).eq(pk, req.params.id).select().maybeSingle()
    );
    if (!row) throw new NotFoundError(`${table} '${req.params.id}' not found.`);
    res.json({ data: toApi(row) });
  });

  router.put('/:id', update);
  router.patch('/:id', update);

  // DELETE
  router.delete(
    '/:id',
    asyncHandler(async (req, res) => {
      if (hooks.beforeDelete) await hooks.beforeDelete({ id: req.params.id, req });
      const rows = unwrap(
        await supabase.from(table).delete().eq(pk, req.params.id).select()
      );
      if (!rows || rows.length === 0) throw new NotFoundError(`${table} '${req.params.id}' not found.`);
      res.json({ data: toApi(rows[0]) });
    })
  );

  return router;
}
