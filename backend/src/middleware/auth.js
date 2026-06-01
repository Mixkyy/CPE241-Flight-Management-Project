import jwt from 'jsonwebtoken';
import { createRemoteJWKSet, jwtVerify, decodeProtectedHeader } from 'jose';
import { AuthError } from '../lib/errors.js';

// Modern Supabase projects sign user access tokens with asymmetric keys (ES256/RS256)
// exposed via JWKS. Legacy projects still use a shared HS256 secret. We support both:
// inspect the JWT header, then verify against the right key material.

let jwks = null;
function getJwks() {
  if (jwks) return jwks;
  const url = process.env.SUPABASE_URL;
  if (!url) return null;
  jwks = createRemoteJWKSet(new URL(`${url}/auth/v1/.well-known/jwks.json`));
  return jwks;
}

export async function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(new AuthError('Missing Bearer token.'));
  }

  try {
    const alg = decodeProtectedHeader(token).alg;

    if (alg === 'HS256') {
      // Legacy projects: shared secret, verify with jsonwebtoken.
      const secret = process.env.SUPABASE_JWT_SECRET;
      if (!secret) return next(new AuthError('Server auth not configured (SUPABASE_JWT_SECRET).'));
      const payload = jwt.verify(token, secret);
      req.user = { id: payload.sub, email: payload.email, role: payload.role };
      return next();
    }

    // ES256 / RS256: verify against the project's JWKS.
    const ks = getJwks();
    if (!ks) return next(new AuthError('Server auth not configured (SUPABASE_URL).'));
    const { payload } = await jwtVerify(token, ks, {
      issuer: `${process.env.SUPABASE_URL}/auth/v1`,
    });
    req.user = { id: payload.sub, email: payload.email, role: payload.role };
    next();
  } catch (err) {
    next(new AuthError('Invalid or expired token.'));
  }
}
