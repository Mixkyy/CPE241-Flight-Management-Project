import { z } from 'zod';
import { compositeRouter } from '../lib/compositeRouter.js';

export default compositeRouter({
  table: 'flightseat',
  keys: [
    { api: 'flightNo', db: 'flightno' },
    { api: 'seatNumber', db: 'seatnumber' },
  ],
  toApi: (r) => ({
    flightNo: r.flightno,
    seatNumber: r.seatnumber,
    seatClassId: r.seatclassid,
    availability: r.availabilitystatus,
  }),
  toDb: (b) => ({
    flightno: b.flightNo,
    seatnumber: b.seatNumber,
    seatclassid: b.seatClassId,
    availabilitystatus: b.availability,
  }),
  schema: z.object({
    flightNo: z.string().min(1),
    seatNumber: z.string().min(1),
    seatClassId: z.string().min(1),
    availability: z.string().min(1),
  }),
  filters: { flightNo: 'flightno', seatClassId: 'seatclassid' },
  order: { column: 'seatnumber', ascending: true },
});
