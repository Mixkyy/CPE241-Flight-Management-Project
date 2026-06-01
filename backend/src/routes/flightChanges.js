import { z } from 'zod';
import { crudRouter } from '../lib/crud.js';
import { nextId } from '../lib/genId.js';

const omitUndefined = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));

export default crudRouter({
  table: 'flightchange',
  pk: 'changeid',
  toApi: (r) => ({
    id: r.changeid,
    oldBookingSegmentId: r.oldbookingsegmentid,
    newFlightNo: r.newflightno,
    changeDate: r.changedate,
    changeFee: Number(r.changefee || 0),
    reason: r.reason,
  }),
  toDb: (b) =>
    omitUndefined({
      oldbookingsegmentid: b.oldBookingSegmentId,
      newflightno: b.newFlightNo,
      changedate: b.changeDate,
      changefee: b.changeFee,
      reason: b.reason,
    }),
  createSchema: z.object({
    oldBookingSegmentId: z.string().min(1),
    newFlightNo: z.string().min(1),
    changeDate: z.string().optional(),
    changeFee: z.coerce.number().nonnegative(),
    reason: z.string().min(1),
  }),
  filters: { oldBookingSegmentId: 'oldbookingsegmentid', newFlightNo: 'newflightno' },
  order: { column: 'changedate', ascending: false },
  hooks: {
    async beforeCreate({ dbRow }) {
      if (!dbRow.changedate) dbRow.changedate = new Date().toISOString();
      dbRow.changeid = await nextId('flightchange', 'changeid', 'FC', { start: 1, width: 3 });
      return dbRow;
    },
  },
});
