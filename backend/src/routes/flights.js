import { z } from 'zod';
import { crudRouter } from '../lib/crud.js';
import { supabase } from '../supabase.js';
import { unwrap } from '../lib/db.js';
import { LogicError } from '../lib/errors.js';

const omitUndefined = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));

const toApi = (r) => ({
  no: r.flightno,
  from: r.departureairportcode,
  to: r.destinationairportcode,
  departure: r.departuredatetime,
  arrival: r.arrivaldatetime,
  duration: r.duration,
  aircraftId: r.aircraftid,
  status: r.flightstatus,
});

const toDb = (b) =>
  omitUndefined({
    flightno: b.no,
    departureairportcode: b.from,
    destinationairportcode: b.to,
    departuredatetime: b.departure,
    duration: b.duration,
    aircraftid: b.aircraftId,
    flightstatus: b.status,
  });

const schema = z.object({
  no: z.string().min(1),
  from: z.string().length(3),
  to: z.string().length(3),
  departure: z.string().min(1),
  duration: z.coerce.number().int().positive(),
  aircraftId: z.string().min(1),
  status: z.string().min(1),
});

// arrival = departure + duration minutes
function computeArrival(departure, duration) {
  const dep = new Date(departure);
  if (Number.isNaN(dep.getTime())) throw new LogicError('Invalid departure date/time.');
  return new Date(dep.getTime() + duration * 60000).toISOString();
}

async function assertAircraftActive(aircraftId) {
  const aircraft = unwrap(
    await supabase.from('aircraft').select('status').eq('aircraftid', aircraftId).maybeSingle()
  );
  if (!aircraft) throw new LogicError(`Aircraft '${aircraftId}' does not exist.`);
  if (aircraft.status !== 'Active') {
    throw new LogicError(`Aircraft '${aircraftId}' is not Active (status: ${aircraft.status}).`);
  }
}

export default crudRouter({
  table: 'flight',
  pk: 'flightno',
  toApi,
  toDb,
  createSchema: schema,
  filters: { from: 'departureairportcode', to: 'destinationairportcode', status: 'flightstatus' },
  search: { param: 'q', columns: ['flightno'] },
  order: { column: 'departuredatetime', ascending: true },
  hooks: {
    async beforeCreate({ body, dbRow }) {
      if (body.from === body.to) {
        throw new LogicError('Departure and destination airports must differ.');
      }
      await assertAircraftActive(body.aircraftId);
      dbRow.arrivaldatetime = computeArrival(body.departure, body.duration);
      return dbRow;
    },
    async beforeUpdate({ body, dbRow }) {
      if (body.from && body.to && body.from === body.to) {
        throw new LogicError('Departure and destination airports must differ.');
      }
      if (body.aircraftId) await assertAircraftActive(body.aircraftId);
      if (body.departure !== undefined && body.duration !== undefined) {
        dbRow.arrivaldatetime = computeArrival(body.departure, body.duration);
      }
      return dbRow;
    },
  },
});
