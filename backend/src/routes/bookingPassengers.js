import { z } from 'zod';
import { crudRouter } from '../lib/crud.js';
import { nextId } from '../lib/genId.js';

export default crudRouter({
  table: 'bookingpassenger',
  pk: 'bookingpassengerid',
  toApi: (r) => ({ id: r.bookingpassengerid, bookingNo: r.bookingno, passengerId: r.passengerid }),
  toDb: (b) => ({ bookingno: b.bookingNo, passengerid: b.passengerId }),
  createSchema: z.object({
    bookingNo: z.string().min(1),
    passengerId: z.string().min(1),
  }),
  filters: { bookingNo: 'bookingno', passengerId: 'passengerid' },
  order: { column: 'bookingpassengerid', ascending: true },
  hooks: {
    async beforeCreate({ dbRow }) {
      dbRow.bookingpassengerid = await nextId('bookingpassenger', 'bookingpassengerid', 'BP', { start: 1, width: 3 });
      return dbRow;
    },
  },
});
