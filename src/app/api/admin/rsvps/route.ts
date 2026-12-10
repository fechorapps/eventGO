import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { eventIdOfGuest, eventIdOfRsvp, requireAdmin } from '@/lib/auth';
import { ensureUniqueRsvpSlug } from '@/lib/rsvp-slug';
import { normalizeMealType } from '@/lib/meal';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const eventIdParam = searchParams.get('eventId');
    // Sin eventId son las familias de todos los eventos: solo el dueño.
    const guard = eventIdParam
      ? await requireAdmin('rsvps:manage', parseInt(eventIdParam, 10))
      : await requireAdmin('events:list');
    if (guard.denied) return guard.denied;

    const where: any = {};
    if (eventIdParam) {
      where.eventId = parseInt(eventIdParam, 10);
    }

    // Retrieve RSVPs with nested guests using Prisma, filtered optionally by eventId
    const rsvpsData = await prisma.rsvp.findMany({
      where,
      include: {
        guests: {
          orderBy: {
            id: 'asc',
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Auto-reparación: familias creadas antes de que se generara el slug quedan
    // con slug null y su liga personalizada (/e/...?f=) viaja vacía, por lo que
    // no precarga a nadie. Les asignamos un slug la primera vez que el panel las
    // lista, para que el botón de compartir por WhatsApp funcione.
    for (const rsvp of rsvpsData) {
      if (!rsvp.slug) {
        const slug = await ensureUniqueRsvpSlug(prisma.rsvp, rsvp.familyName);
        await prisma.rsvp.update({ where: { id: rsvp.id }, data: { slug } });
        rsvp.slug = slug;
      }
    }

    // Map database properties to front-end camelCase structure
    const rsvps = rsvpsData.map((rsvp) => ({
      id: rsvp.id,
      slug: rsvp.slug || '',
      familyName: rsvp.familyName,
      invitedBy: rsvp.invitedBy || '',
      invitationSent: rsvp.invitationSent,
      contactPhone: rsvp.contactPhone || '',
      comments: rsvp.comments || '',
      attending: rsvp.attending,
      side: rsvp.side || null,
      tableId: rsvp.tableId ?? null,
      createdAt: rsvp.createdAt.toISOString(),
      guests: rsvp.guests.map((g) => ({
        id: g.id,
        name: g.name,
        isChild: g.isChild,
        mealType: g.mealType,
        confirmed: g.confirmed,
        tableId: g.tableId ?? null,
      })),
    }));

    return NextResponse.json({ rsvps });
  } catch (error: any) {
    console.error('Error fetching RSVPs with Prisma:', error);
    return NextResponse.json({ error: 'Error al obtener la lista de confirmaciones' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const guestId = Number(searchParams.get('guestId'));
    if (Number.isInteger(guestId) && guestId > 0) {
      const guard = await requireAdmin('rsvps:manage', await eventIdOfGuest(guestId));
      if (guard.denied) return guard.denied;
      await prisma.guest.delete({ where: { id: guestId } });
      return NextResponse.json({ success: true });
    }

    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'ID requerido' }, { status: 400 });
    }
    const guard = await requireAdmin('rsvps:manage', await eventIdOfRsvp(parseInt(id, 10)));
    if (guard.denied) return guard.denied;

    await prisma.rsvp.delete({
      where: {
        id: parseInt(id, 10),
      },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error deleting RSVP with Prisma:', error);
    return NextResponse.json({ error: 'Error al eliminar la confirmación' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();

    // Check if we are updating a single guest's confirmation status or the
    // dish they will be served (platillo de adulto / de niño).
    if (body?.guestId !== undefined) {
      const guestId = Number(body.guestId);
      if (!Number.isInteger(guestId) || guestId <= 0) {
        return NextResponse.json({ error: 'ID de invitado inválido' }, { status: 400 });
      }
      const guard = await requireAdmin('rsvps:manage', await eventIdOfGuest(guestId));
      if (guard.denied) return guard.denied;

      const data: { confirmed?: boolean | null; mealType?: string } = {};

      if (body.mealType !== undefined) {
        data.mealType = normalizeMealType(body.mealType);
      }

      if (body.confirmed !== undefined) {
        data.confirmed = body.confirmed === null ? null : Boolean(body.confirmed);
      }

      if (Object.keys(data).length === 0) {
        return NextResponse.json({ error: 'No hay cambios que aplicar al invitado' }, { status: 400 });
      }

      const guest = await prisma.guest.update({
        where: { id: guestId },
        data,
      });

      return NextResponse.json({
        success: true,
        guest: {
          id: guest.id,
          confirmed: guest.confirmed,
          mealType: guest.mealType,
        },
      });
    }

    // Default: update RSVP invitationSent status
    const id = Number(body?.id);
    const invitationSent = body?.invitationSent;

    if (!Number.isInteger(id) || id <= 0 || typeof invitationSent !== 'boolean') {
      return NextResponse.json({ error: 'Datos inválidos' }, { status: 400 });
    }
    const guard = await requireAdmin('rsvps:manage', await eventIdOfRsvp(id));
    if (guard.denied) return guard.denied;

    const rsvp = await prisma.rsvp.update({
      where: { id },
      data: { invitationSent },
    });

    return NextResponse.json({
      success: true,
      rsvp: {
        id: rsvp.id,
        invitationSent: rsvp.invitationSent,
      },
    });
  } catch (error: any) {
    console.error('Error updating RSVP or guest status:', error);
    return NextResponse.json({ error: 'Error al actualizar la confirmación' }, { status: 500 });
  }
}
