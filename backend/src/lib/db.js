import { ConflictError, LogicError, ValidationError, NotFoundError, ApiError } from './errors.js';

// Map a Supabase/Postgres error to the appropriate ApiError.
export function mapDbError(error) {
  if (!error) return null;
  const code = error.code;
  const msg = error.message || 'Database error.';

  switch (code) {
    case '23505': // unique_violation
      return new ConflictError('Duplicate entry: ' + (error.details || msg));
    case '23503': // foreign_key_violation (RI restrict / bad FK)
      return new LogicError(
        'Operation blocked by a related record (foreign key constraint).'
      );
    case '23502': // not_null_violation
      return new ValidationError('Missing required field: ' + (error.details || msg));
    case '23514': // check_violation
      return new LogicError('Business rule violated: ' + msg);
    case 'PGRST116': // no rows returned for .single()
      return new NotFoundError();
    default:
      return new ApiError(500, 'DB_ERROR', msg, error.details);
  }
}

// Unwrap a supabase-js result, throwing a mapped ApiError on failure.
export function unwrap({ data, error }) {
  if (error) throw mapDbError(error);
  return data;
}
