import { z } from 'zod';
import { crudRouter } from '../lib/crud.js';

const toApi = (r) => ({ id: r.methodid, name: r.methodname });
const toDb = (b) => ({ methodid: b.id, methodname: b.name });

const schema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
});

export default crudRouter({
  table: 'paymentmethod',
  pk: 'methodid',
  toApi,
  toDb,
  createSchema: schema,
  order: { column: 'methodid', ascending: true },
});
