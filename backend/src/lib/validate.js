import { ValidationError } from './errors.js';

// Parse `data` with a zod schema, throwing a ValidationError on failure.
export function validate(schema, data) {
  const result = schema.safeParse(data);
  if (!result.success) {
    const details = result.error.issues.map((i) => ({
      field: i.path.join('.'),
      message: i.message,
    }));
    throw new ValidationError('Missing or invalid fields.', details);
  }
  return result.data;
}
