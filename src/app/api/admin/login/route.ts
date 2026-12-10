import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { issueSession, ownerPassword } from '@/lib/auth';
import { passwordTag, safeEqual, verifyEventPassword } from '@/lib/admin/session';

export async function POST(request: Request) {
  try {
    const { password } = await request.json();
    if (typeof password !== 'string' || password.length === 0 || password.length > 200) {
      return NextResponse.json({ error: 'Contraseña incorrecta' }, { status: 401 });
    }

    if (safeEqual(password, ownerPassword())) {
      return issueSession(NextResponse.json({ success: true, role: 'owner' }), { role: 'owner' });
    }

    // Contraseña de la familia: se compara contra cada evento que tenga una.
    const events = await prisma.event.findMany({
      where: { adminPasswordHash: { not: null } },
      select: { id: true, adminPasswordHash: true },
    });
    for (const event of events) {
      if (event.adminPasswordHash && (await verifyEventPassword(password, event.adminPasswordHash))) {
        return issueSession(NextResponse.json({ success: true, role: 'event', eventId: event.id }), {
          role: 'event',
          eventId: event.id,
          tag: passwordTag(event.adminPasswordHash),
        });
      }
    }

    return NextResponse.json({ error: 'Contraseña incorrecta' }, { status: 401 });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'Error en el servidor' }, { status: 500 });
  }
}
