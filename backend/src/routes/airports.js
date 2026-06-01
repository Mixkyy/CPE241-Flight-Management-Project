import { z } from 'zod';
import { crudRouter } from '../lib/crud.js';

const toApi = (r) => ({
  code: r.airportcode,
  name: r.airportname,
  city: r.city,
  country: r.country,
});

const toDb = (b) => ({
  airportcode: b.code,
  airportname: b.name,
  city: b.city,
  country: b.country,
});

const schema = z.object({
  code: z.string().length(3),
  name: z.string().min(1),
  city: z.string().min(1),
  country: z.string().min(1),
});

export default crudRouter({
  table: 'airport',
  pk: 'airportcode',
  toApi,
  toDb,
  createSchema: schema,
  search: { param: 'q', columns: ['airportcode', 'airportname', 'city'] },
  order: { column: 'airportcode', ascending: true },
});
