import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { parseDesignDocument, rsvpModeOf } from '@/lib/invitation/design';
import { guestsFromCounts, parseCountReply } from '@/lib/rsvp-count';

// La familia confirma desde su enlace privado (?f=<rsvp.slug>) cuántos
// adultos y niños van. El slug es lo que prueba que es esa familia.
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const rsvpSlug = typeof body?.rsvpSlug === 'string' ? body.rsvpSlug : '';
    if (!rsvpSlug) {
      return NextResponse.json({ error: 'Esta confirmación solo se puede hacer desde tu enlace personal.' }, { status: 401 });
    }

    const rsvp = await prisma.rsvp.findUnique({
      where: { slug: rsvpSlug },
      select: { id: true, event: { select: { design: true } } },
    });
    if (!rsvp) {
      return NextResponse.json({ error: 'No encontramos tu invitación.' }, { status: 404 });
    }
    if (rsvpModeOf(parseDesignDocument(rsvp.event.design)) !== 'count') {
      return NextResponse.json({ error: 'Este evento confirma por nombre.' }, { status: 400 });
    }

    const reply = parseCountReply(body);
    if (!reply.ok) return NextResponse.json({ error: reply.error }, { status: 400 });

    // Se reemplazan los invitados de esta familia (y solo de ella). Si el
    // organizador ya los había sentado en mesas, esa asignación se pierde:
    // la cantidad cambió y hay que volver a acomodarlos.
    await prisma.$transaction([
      prisma.guest.deleteMany({ where: { rsvpId: rsvp.id } }),
      prisma.guest.createMany({ data: guestsFromCounts(reply.adults, reply.children).map((g) => ({ ...g, rsvpId: rsvp.id })) }),
      prisma.rsvp.update({
        where: { id: rsvp.id },
        // Si la familia respondió desde su enlace, la invitación le llegó.
        data: { attending: reply.attending, comments: reply.comments || null, tableId: null, invitationSent: true },
      }),
    ]);

    return NextResponse.json({ success: true, attending: reply.attending, adults: reply.adults, children: reply.children });
  } catch (error) {
    console.error('Error saving count RSVP:', error);
    return NextResponse.json({ error: 'No se pudo guardar tu confirmación. Inténtalo de nuevo.' }, { status: 500 });
  }
}
