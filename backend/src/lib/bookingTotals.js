import { supabase } from '../supabase.js';
import { unwrap } from './db.js';

// totalamount on BOOKING = sum of seatprice across all of its segments.
// Segments link to a booking via bookingpassenger.bookingno.
export async function recomputeBookingTotal(bookingno) {
  const links = unwrap(
    await supabase.from('bookingpassenger').select('bookingpassengerid').eq('bookingno', bookingno)
  );
  const ids = links.map((l) => l.bookingpassengerid);

  let total = 0;
  if (ids.length) {
    const segments = unwrap(
      await supabase.from('bookingsegment').select('seatprice').in('bookingpassengerid', ids)
    );
    total = segments.reduce((sum, s) => sum + Number(s.seatprice || 0), 0);
  }

  unwrap(await supabase.from('booking').update({ totalamount: total }).eq('bookingno', bookingno));
  return total;
}

// Find the parent booking number for a given bookingpassenger id.
export async function bookingNoForPassengerLink(bookingPassengerId) {
  const link = unwrap(
    await supabase
      .from('bookingpassenger')
      .select('bookingno')
      .eq('bookingpassengerid', bookingPassengerId)
      .maybeSingle()
  );
  return link?.bookingno || null;
}
