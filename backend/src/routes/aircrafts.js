import { z } from 'zod';
import { crudRouter } from '../lib/crud.js';

const toApi = (r) => ({
  no: r.aircraftid,
  typeId: r.aircrafttypeid,
  manufactured: r.manufacturingdate,
  status: r.status,
});

const toDb = (b) => ({
  aircraftid: b.no,
  aircrafttypeid: b.typeId,
  manufacturingdate: b.manufactured,
  status: b.status,
});

const schema = z.object({
  no: z.string().min(1),
  typeId: z.string().min(1),
  manufactured: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected YYYY-MM-DD'),
  status: z.enum(['Active', 'Maintenance', 'Inactive']),
});

export default crudRouter({
  table: 'aircraft',
  pk: 'aircraftid',
  toApi,
  toDb,
  createSchema: schema,
  filters: { type: 'aircrafttypeid', status: 'status' },
  search: { param: 'q', columns: ['aircraftid'] },
  order: { column: 'aircraftid', ascending: true },
});
