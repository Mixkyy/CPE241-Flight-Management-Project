import { supabase } from '../supabase.js';
import { unwrap } from './db.js';

/**
 * Generate the next ID for a "prefix + zero-padded number" PK (e.g. P001, BK1026,
 * BS010). The PDF spec calls these "Auto", but the live Supabase tables have no
 * sequences/triggers, so the API generates them.
 *
 * Strategy: fetch the lexicographically-largest existing ID with this prefix,
 * parse the trailing digits, increment, preserve width. Width matters: if existing
 * IDs are 3-digit (P007), keep 3 digits. For an empty table, fall back to `start`
 * and `width`.
 *
 *   nextId('passenger', 'passengerid', 'P', { start: 1, width: 3 })   -> P008
 *   nextId('booking',   'bookingno',  'BK', { start: 1001, width: 4 }) -> BK1026
 */
export async function nextId(table, pkColumn, prefix, { start = 1, width = 3 } = {}) {
  const rows = unwrap(
    await supabase
      .from(table)
      .select(pkColumn)
      .like(pkColumn, `${prefix}%`)
      .order(pkColumn, { ascending: false })
      .limit(1)
  );

  let nextNum = start;
  let pad = width;

  if (rows.length > 0) {
    const tail = String(rows[0][pkColumn]).slice(prefix.length);
    const num = parseInt(tail, 10);
    if (!Number.isNaN(num)) {
      nextNum = num + 1;
      pad = tail.length;
    }
  }
  return prefix + String(nextNum).padStart(pad, '0');
}
