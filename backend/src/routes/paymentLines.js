import { z } from 'zod';
import { compositeRouter } from '../lib/compositeRouter.js';

export default compositeRouter({
  table: 'paymentline',
  keys: [
    { api: 'paymentNo', db: 'paymentno' },
    { api: 'bookingNo', db: 'bookingno' },
  ],
  toApi: (r) => ({ paymentNo: r.paymentno, bookingNo: r.bookingno, amountDue: Number(r.amountdue || 0) }),
  toDb: (b) => ({ paymentno: b.paymentNo, bookingno: b.bookingNo, amountdue: b.amountDue }),
  schema: z.object({
    paymentNo: z.string().min(1),
    bookingNo: z.string().min(1),
    amountDue: z.coerce.number().nonnegative(),
  }),
  filters: { paymentNo: 'paymentno', bookingNo: 'bookingno' },
  order: { column: 'bookingno', ascending: true },
});
