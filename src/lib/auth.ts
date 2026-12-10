import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { can, type AdminAction } from '@/lib/admin/policy';
import crypto from 'node:crypto';
import { assertRealSecret, passwordTag, readSession, signSession, type AdminSession } from '@/lib/admin/session';

export const SESSION_COOKIE = 'admin_token';
export const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

const isProduction = process.env.NODE_ENV === 'production';

export function sessionSecret(): string {
  return assertRealSecret('JWT_SECRET', process.env.JWT_SECRET, isProduction, 'supersecretjwtkeyforbautizo2026');
}

export function ownerPassword(): string {
  return assertRealSecret('ADMIN_PASSWORD', process.env.ADMIN_PASSWORD, isProduction, 'bautizo2026');
}

/** Huella de la contraseña del dueño (nunca la contraseña misma). */
export function ownerTag(): string {
  return passwordTag(crypto.createHmac('sha256', sessionSecret()).update(ownerPassword()).digest('hex'));
}

/**
 * Sesión del panel o null. La de la familia solo vale mientras la contraseña
 * de su evento sea la misma con la que entró.
 */
export async function getAdminSession(): Promise<AdminSession | null> {
  try {
    const cookieStore = await cookies();
    const session = readSession(cookieStore.get(SESSION_COOKIE)?.value, sessionSecret(), Date.now());
    if (!session) return null;
    if (session.role === 'owner') return session.tag === ownerTag() ? session : null;

    const event = await prisma.event.findUnique({
      where: { id: session.eventId },
      select: { adminPasswordHash: true },
    });
    if (!event?.adminPasswordHash || passwordTag(event.adminPasswordHash) !== session.tag) return null;
    return session;
  } catch (error) {
    console.error('Error verifying admin session:', error);
    return null;
  }
}

/** Compatibilidad: ¿hay alguna sesión válida del panel? */
export async function verifyAdmin(): Promise<boolean> {
  return (await getAdminSession()) !== null;
}

type SessionClaims = { role: 'owner'; tag: string } | { role: 'event'; eventId: number; tag: string };

export function issueSession(response: NextResponse, session: SessionClaims): NextResponse {
  const full: AdminSession = { ...session, exp: Date.now() + SESSION_TTL_MS };
  response.cookies.set(SESSION_COOKIE, signSession(full, sessionSecret()), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: SESSION_TTL_MS / 1000,
    path: '/',
  });
  return response;
}

type Guard = { session: AdminSession; denied?: undefined } | { session?: undefined; denied: NextResponse };

/**
 * Para las rutas del API: 401 sin sesión, 403 si la sesión no puede hacer
 * `action` sobre `eventId` (ya resuelto). Uso:
 *   const g = await requireAdmin('rsvps:manage', eventId); if (g.denied) return g.denied;
 */
export async function requireAdmin(action: AdminAction, eventId: number | null = null): Promise<Guard> {
  const session = await getAdminSession();
  if (!session) return { denied: NextResponse.json({ error: 'No autorizado' }, { status: 401 }) };
  if (!can(session, action, eventId)) {
    return { denied: NextResponse.json({ error: 'No tienes permiso para esta acción' }, { status: 403 }) };
  }
  return { session };
}

// El evento al que pertenece un rsvp, invitado o mesa (null si no existe).
export async function eventIdOfRsvp(id: number): Promise<number | null> {
  if (!Number.isInteger(id) || id <= 0) return null;
  return (await prisma.rsvp.findUnique({ where: { id }, select: { eventId: true } }))?.eventId ?? null;
}

export async function eventIdOfGuest(id: number): Promise<number | null> {
  if (!Number.isInteger(id) || id <= 0) return null;
  const guest = await prisma.guest.findUnique({ where: { id }, select: { rsvp: { select: { eventId: true } } } });
  return guest?.rsvp.eventId ?? null;
}
