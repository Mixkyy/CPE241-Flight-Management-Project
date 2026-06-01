export class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export class ValidationError extends ApiError {
  constructor(message = 'Invalid request body.', details) {
    super(400, 'VALIDATION_ERROR', message, details);
  }
}

export class NotFoundError extends ApiError {
  constructor(message = 'Resource not found.') {
    super(404, 'NOT_FOUND', message);
  }
}

export class ConflictError extends ApiError {
  constructor(message = 'Duplicate entry.') {
    super(409, 'CONFLICT', message);
  }
}

export class LogicError extends ApiError {
  constructor(message = 'Request violates a business rule.') {
    super(422, 'LOGIC_ERROR', message);
  }
}

export class AuthError extends ApiError {
  constructor(message = 'Authentication required.') {
    super(401, 'UNAUTHORIZED', message);
  }
}
