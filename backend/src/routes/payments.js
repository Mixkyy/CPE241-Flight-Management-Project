import { z } from 'zod';
import { crudRouter } from '../lib/crud.js';
import { nextId } from '../lib/genId.js';

const omitUndefined = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));

export default crudRouter({
  table: 'payment',
  pk: 'paymentno',
  toApi: (r) => ({
    no: r.paymentno,
    methodId: r.methodid,
    amountPaid: Number(r.amountpaid || 0),
    reference: r.paymentreference,
    date: r.paymentdate,
  }),
  toDb: (b) =>
    omitUndefined({
      methodid: b.methodId,
      amountpaid: b.amountPaid,
      paymentreference: b.reference,
      paymentdate: b.date,
    }),
  createSchema: z.object({
    methodId: z.string().min(1),
    amountPaid: z.coerce.number().nonnegative(),
    reference: z.string().min(1),
    date: z.string().optional(),
  }),
  filters: { methodId: 'methodid' },
  order: { column: 'paymentdate', ascending: false },
  hooks: {
    async beforeCreate({ dbRow }) {
      if (!dbRow.paymentdate) dbRow.paymentdate = new Date().toISOString();
      dbRow.paymentno = await nextId('payment', 'paymentno', 'PAY', { start: 1, width: 3 });
      return dbRow;
    },
  },
});
