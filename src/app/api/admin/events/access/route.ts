import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { ownerPassword, requireAdmin } from '@/lib/auth';
import { hashEventPassword, safeEqual, verifyEventPassword } from '@/lib/admin/session';

export const EVENT_PASSWORD_MIN = 10;

// Crea o cambia la contraseña con la que la familia entra solo a su evento.
// Cambiarla cierra las sesiones abiertas con la anterior.
export async function POST(request: Request) {
  try {
    const guard = await requireAdmin('access:manage');
    if (guard.denied) return guard.denied;

    const { eventId, password } = await request.json();
    const id = Number(eventId);
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: 'Evento inválido' }, { status: 400 });
    }
    if (typeof password !== 'string' || password.trim().length < EVENT_PASSWORD_MIN || password.length > 200) {
      return NextResponse.json(
        { error: `La contraseña debe tener al menos ${EVENT_PASSWORD_MIN} caracteres.` },
        { status: 400 },
      );
    }
    const clean = password.trim();
    if (safeEqual(clean, ownerPassword())) {
      return NextResponse.json({ error: 'Usa una contraseña distinta a la del administrador.' }, { status: 400 });
    }

    // El login identifica el evento solo por la contraseña: no puede repetirse.
    const others = await prisma.event.findMany({
      where: { adminPasswordHash: { not: null }, NOT: { id } },
      select: { adminPasswordHash: true },
    });
    for (const other of others) {
      if (other.adminPasswordHash && (await verifyEventPassword(clean, other.adminPasswordHash))) {
        return NextResponse.json({ error: 'Esa contraseña ya la usa otro evento.' }, { status: 400 });
      }
    }

    const exists = await prisma.event.findUnique({ where: { id }, select: { id: true } });
    if (!exists) return NextResponse.json({ error: 'Evento no encontrado' }, { status: 404 });

    await prisma.event.update({ where: { id }, data: { adminPasswordHash: await hashEventPassword(clean) } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error setting event access:', error);
    return NextResponse.json({ error: 'Error al guardar el acceso' }, { status: 500 });
  }
}

// Quita el acceso de la familia (y cierra sus sesiones).
export async function DELETE(request: Request) {
  try {
    const guard = await requireAdmin('access:manage');
    if (guard.denied) return guard.denied;

    const id = Number(new URL(request.url).searchParams.get('eventId'));
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: 'Evento inválido' }, { status: 400 });
    }
    await prisma.event.update({ where: { id }, data: { adminPasswordHash: null } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error removing event access:', error);
    return NextResponse.json({ error: 'Error al quitar el acceso' }, { status: 500 });
  }
}
