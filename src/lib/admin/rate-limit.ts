type Bucket = { failures: number; lockedUntil: number };

const buckets = new Map<string, Bucket>();

export const LOGIN_LIMIT = 8;
export const LOGIN_WINDOW_MS = 15 * 60 * 1000;

export function loginRateKey(email: string): string {
  return email.trim().toLowerCase();
}

export class LoginLockedError extends Error {
  constructor() {
    super("Too many sign-in attempts. Wait and try again.");
  }
}

export function assertLoginAllowed(email: string, now = Date.now()): void {
  const bucket = buckets.get(loginRateKey(email));
  if (bucket && bucket.lockedUntil > now) throw new LoginLockedError();
}

export function recordLoginFailure(email: string, now = Date.now()): void {
  const key = loginRateKey(email);
  const bucket = buckets.get(key) ?? { failures: 0, lockedUntil: 0 };
  if (bucket.lockedUntil <= now) {
    const expired = bucket.lockedUntil !== 0 && bucket.lockedUntil <= now;
    if (expired) bucket.failures = 0;
  }
  bucket.failures += 1;
  if (bucket.failures >= LOGIN_LIMIT) {
    bucket.lockedUntil = now + LOGIN_WINDOW_MS;
    bucket.failures = 0;
  }
  buckets.set(key, bucket);
}

export function clearLoginFailures(email: string): void {
  buckets.delete(loginRateKey(email));
}

export function resetLoginRateLimit(): void {
  buckets.clear();
}
