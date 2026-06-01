import { z } from 'zod';
import { compositeRouter } from '../lib/compositeRouter.js';

export default compositeRouter({
  table: 'flightseatprice',
  keys: [
    { api: 'flightNo', db: 'flightno' },
    { api: 'seatClassId', db: 'seatclassid' },
  ],
  toApi: (r) => ({ flightNo: r.flightno, seatClassId: r.seatclassid, basePrice: r.baseprice }),
  toDb: (b) => ({ flightno: b.flightNo, seatclassid: b.seatClassId, baseprice: b.basePrice }),
  schema: z.object({
    flightNo: z.string().min(1),
    seatClassId: z.string().min(1),
    basePrice: z.coerce.number().nonnegative(),
  }),
  filters: { flightNo: 'flightno', seatClassId: 'seatclassid' },
  order: { column: 'seatclassid', ascending: true },
});
