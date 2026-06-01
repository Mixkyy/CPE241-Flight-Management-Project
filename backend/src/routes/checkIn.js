import { z } from 'zod';
import { crudRouter } from '../lib/crud.js';
import { nextId } from '../lib/genId.js';

const omitUndefined = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));

export default crudRouter({
  table: 'checkin',
  pk: 'checkinid',
  toApi: (r) => ({
    id: r.checkinid,
    bookingSegmentId: r.bookingsegmentid,
    checkInTime: r.checkintime,
    boardingSequence: r.boardingsequence,
    baggageWeight: r.baggageweight,
    status: r.status,
  }),
  toDb: (b) =>
    omitUndefined({
      bookingsegmentid: b.bookingSegmentId,
      checkintime: b.checkInTime,
      boardingsequence: b.boardingSequence,
      baggageweight: b.baggageWeight,
      status: b.status,
    }),
  createSchema: z.object({
    bookingSegmentId: z.string().min(1),
    checkInTime: z.string().optional(),
    boardingSequence: z.string().min(1),
    baggageWeight: z.coerce.number().nonnegative().optional(),
    status: z.string().min(1),
  }),
  filters: { bookingSegmentId: 'bookingsegmentid', status: 'status' },
  order: { column: 'checkintime', ascending: true },
  hooks: {
    async beforeCreate({ dbRow }) {
      if (!dbRow.checkintime) dbRow.checkintime = new Date().toISOString();
      dbRow.checkinid = await nextId('checkin', 'checkinid', 'CI', { start: 1, width: 3 });
      return dbRow;
    },
  },
});
