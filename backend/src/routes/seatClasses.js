import { z } from 'zod';
import { crudRouter } from '../lib/crud.js';

const toApi = (r) => ({ id: r.seatclassid, name: r.seatclassname });
const toDb = (b) => ({ seatclassid: b.id, seatclassname: b.name });

const schema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
});

export default crudRouter({
  table: 'seatclass',
  pk: 'seatclassid',
  toApi,
  toDb,
  createSchema: schema,
  search: { param: 'q', columns: ['seatclassid', 'seatclassname'] },
  order: { column: 'seatclassid', ascending: true },
});
