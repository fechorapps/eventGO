import crypto from 'node:crypto';
import { promisify } from 'node:util';

// Sesión del panel: un token firmado con HMAC que dice quién entró y hasta
// cuándo vale. Reemplaza al hash fijo de la contraseña, que no caducaba ni
// distinguía entre el dueño y la familia de un evento.
export type AdminSession =
  | { role: 'owner'; exp: number }
  // `tag` es la huella de la contraseña del evento con la que se entró: si
  // el dueño la cambia o la quita, la sesión deja de coincidir y se cierra.
  | { role: 'event'; eventId: number; tag: string; exp: number };

const VERSION = 'v1';

function sign(payload: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(`${VERSION}.${payload}`).digest('base64url');
}

export function signSession(session: AdminSession, secret: string): string {
  const payload = Buffer.from(JSON.stringify(session)).toString('base64url');
  return `${VERSION}.${payload}.${sign(payload, secret)}`;
}

function isSession(value: unknown): value is AdminSession {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  if (typeof v.exp !== 'number') return false;
  if (v.role === 'owner') return true;
  return v.role === 'event' && Number.isInteger(v.eventId) && typeof v.tag === 'string';
}

export function readSession(token: string | undefined, secret: string, now: number): AdminSession | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== VERSION) return null;
  const [, payload, signature] = parts;
  const expected = Buffer.from(sign(payload, secret));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !crypto.timingSafeEqual(expected, given)) return null;
  try {
    const session: unknown = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!isSession(session) || session.exp <= now) return null;
    return session;
  } catch {
    return null;
  }
}

const scrypt = promisify(crypto.scrypt) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;

export async function hashEventPassword(password: string): Promise<string> {
  const salt = crypto.randomBytes(16);
  const key = await scrypt(password, salt, 32);
  return `scrypt$${salt.toString('base64url')}$${key.toString('base64url')}`;
}

export async function verifyEventPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, salt, hash] = stored.split('$');
  if (scheme !== 'scrypt' || !salt || !hash) return false;
  const expected = Buffer.from(hash, 'base64url');
  const key = await scrypt(password, Buffer.from(salt, 'base64url'), expected.length);
  return crypto.timingSafeEqual(key, expected);
}

export function passwordTag(stored: string): string {
  return crypto.createHash('sha256').update(stored).digest('base64url').slice(0, 16);
}

export function safeEqual(a: string, b: string): boolean {
  const x = crypto.createHash('sha256').update(a).digest();
  const y = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(x, y);
}
