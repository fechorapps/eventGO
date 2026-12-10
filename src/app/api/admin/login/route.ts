import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { issueSession, ownerPassword, ownerTag } from '@/lib/auth';
import { createAttemptLimiter } from '@/lib/admin/rate-limit';
import { passwordTag, safeEqual, verifyEventPassword } from '@/lib/admin/session';

// 10 intentos fallidos por IP cada 15 minutos: frena el adivinar contraseñas y
// que alguien sature el servidor con verificaciones scrypt.
const limiter = createAttemptLimiter({ max: 10, windowMs: 15 * 60 * 1000 });

function clientIp(request: Request): string {
  // nginx pone X-Real-IP con la IP del visitante (ver nginx.production.conf).
  return request.headers.get('x-real-ip') || request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'desconocida';
}

export async function POST(request: Request) {
  try {
    const ip = clientIp(request);
    if (limiter.blocked(ip, Date.now())) {
      return NextResponse.json({ error: 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.' }, { status: 429 });
    }

    const body = await request.json();
    const password = typeof body?.password === 'string' ? body.password.trim() : '';
    if (password.length === 0 || password.length > 200) {
      limiter.fail(ip, Date.now());
      return NextResponse.json({ error: 'Contraseña incorrecta' }, { status: 401 });
    }

    if (safeEqual(password, ownerPassword())) {
      limiter.reset(ip);
      return issueSession(NextResponse.json({ success: true, role: 'owner' }), { role: 'owner', tag: ownerTag() });
    }

    // Contraseña de la familia: se compara contra cada evento que tenga una.
    const events = await prisma.event.findMany({
      where: { adminPasswordHash: { not: null } },
      select: { id: true, adminPasswordHash: true },
    });
    for (const event of events) {
      if (event.adminPasswordHash && (await verifyEventPassword(password, event.adminPasswordHash))) {
        limiter.reset(ip);
        return issueSession(NextResponse.json({ success: true, role: 'event', eventId: event.id }), {
          role: 'event',
          eventId: event.id,
          tag: passwordTag(event.adminPasswordHash),
        });
      }
    }

    limiter.fail(ip, Date.now());
    return NextResponse.json({ error: 'Contraseña incorrecta' }, { status: 401 });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'Error en el servidor' }, { status: 500 });
  }
}
