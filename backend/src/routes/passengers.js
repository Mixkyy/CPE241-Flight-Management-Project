import { z } from 'zod';
import { crudRouter } from '../lib/crud.js';
import { nextId } from '../lib/genId.js';

const toApi = (r) => ({
  id: r.passengerid,
  firstName: r.firstname,
  lastName: r.lastname,
  name: `${r.firstname} ${r.lastname}`,
  address: r.address,
  country: r.country,
  passport: r.passportno,
  dob: r.dob,
});

const toDb = (b) => ({
  firstname: b.firstName,
  lastname: b.lastName,
  address: b.address,
  country: b.country,
  passportno: b.passport,
  dob: b.dob,
});

// passengerid is DB auto-generated, so it is not part of the create payload.
const schema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  address: z.string().min(1),
  country: z.string().min(1),
  passport: z.string().min(1),
  dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected YYYY-MM-DD'),
});

export default crudRouter({
  table: 'passenger',
  pk: 'passengerid',
  toApi,
  toDb,
  createSchema: schema,
  search: { param: 'q', columns: ['firstname', 'lastname', 'passportno'] },
  order: { column: 'passengerid', ascending: true },
  hooks: {
    async beforeCreate({ dbRow }) {
      dbRow.passengerid = await nextId('passenger', 'passengerid', 'P', { start: 1, width: 3 });
      return dbRow;
    },
  },
});
