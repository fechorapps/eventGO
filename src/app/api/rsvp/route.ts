import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { ensureUniqueRsvpSlug } from '@/lib/rsvp-slug';
import { normalizeMealType } from '@/lib/meal';
import { requireAdmin } from '@/lib/auth';
import { parseDesignDocument, rsvpModeOf } from '@/lib/invitation/design';

// En la confirmación por cantidad la familia se da de alta sin integrantes y
// los integrantes los genera /api/rsvp/count cuando la familia responde.
const isCountMode = (design: unknown) => rsvpModeOf(parseDesignDocument(design)) === 'count';

interface RsvpGuestPayload {
  name: string;
  isChild?: boolean;
  mealType?: string;
  confirmed?: boolean;
}

interface RsvpRequestBody {
  eventId?: number;
  slug?: string;
  familyName?: string;
  invitedBy?: string;
  invitationSent?: boolean;
  contactPhone?: string;
  comments?: string;
  guests?: RsvpGuestPayload[];
  rsvpId?: number;
  // The family's own RSVP slug (from their private ?f=<slug> invite link) —
  // proves this update came from that family, not a guessed sequential id.
  // Not required when the caller is an authenticated admin.
  rsvpSlug?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as RsvpRequestBody;
    const { eventId, slug, familyName, invitedBy, invitationSent, contactPhone, comments, guests, rsvpId, rsvpSlug } = body;

    // Check if we are updating an existing RSVP (pre-registered or previously registered)
    if (rsvpId) {
      const existingRsvp = await prisma.rsvp.findUnique({
        where: { id: rsvpId },
        include: { event: { select: { design: true } } },
      });
      const countMode = existingRsvp ? isCountMode(existingRsvp.event.design) : false;
      const guestsMissing = !guests || !Array.isArray(guests) || guests.length === 0;

      if (!familyName || (!countMode && guestsMissing)) {
        return NextResponse.json(
          { error: 'El nombre de la familia y la lista de invitados son requeridos para actualizar.' },
          { status: 400 }
        );
      }

      if (existingRsvp) {
        // Anyone can guess a sequential rsvpId — only the family holding
        // this RSVP's own private slug, or an authenticated admin, may
        // overwrite it.
        const isOwner = typeof rsvpSlug === 'string' && rsvpSlug.length > 0 && rsvpSlug === existingRsvp.slug;
        if (!isOwner && (await requireAdmin('rsvps:manage', existingRsvp.eventId)).denied) {
          return NextResponse.json(
            { error: 'No autorizado para modificar esta confirmación.' },
            { status: 401 }
          );
        }

        const slug = existingRsvp.slug || await ensureUniqueRsvpSlug(prisma.rsvp, familyName.trim());

        if (countMode) {
          // Editar nombre, teléfono o notas no toca lo que la familia confirmó.
          await prisma.rsvp.update({
            where: { id: rsvpId },
            data: {
              familyName: familyName.trim(),
              slug,
              invitationSent: invitationSent === true,
              contactPhone: contactPhone?.trim() || null,
              comments: comments?.trim() || null,
            },
          });
          return NextResponse.json({ success: true, rsvpId });
        }

        await prisma.$transaction([
          // 1. Delete existing guests for this RSVP to avoid duplicates
          prisma.guest.deleteMany({
            where: { rsvpId },
          }),
          // 2. Update the RSVP parent details
          prisma.rsvp.update({
            where: { id: rsvpId },
            data: {
              familyName: familyName.trim(),
              slug,
              invitedBy: invitedBy?.trim() || null,
              invitationSent: invitationSent === true,
              contactPhone: contactPhone?.trim() || null,
              comments: comments?.trim() || null,
            },
          }),
          // 3. Re-create the guests list with final confirmation statuses
          prisma.guest.createMany({
            data: (guests ?? []).map((guest) => ({
              rsvpId,
              name: guest.name,
              isChild: guest.isChild || false,
              mealType: normalizeMealType(guest.mealType, guest.isChild || false),
              confirmed: guest.confirmed === true ? true : (guest.confirmed === false ? false : null),
            })),
          }),
        ]);

        return NextResponse.json({ success: true, rsvpId });
      }

      return NextResponse.json({ error: 'La confirmación a actualizar no existe.' }, { status: 404 });
    }

    if ((!eventId && !slug) || !familyName) {
      return NextResponse.json(
        { error: 'El ID de evento, nombre de la familia y lista de invitados son requeridos.' },
        { status: 400 }
      );
    }

    let targetEventId = eventId;
    if (!targetEventId && slug) {
      const event = await prisma.event.findUnique({
        where: { slug },
      });
      if (!event) {
        return NextResponse.json({ error: 'Evento no encontrado.' }, { status: 404 });
      }
      targetEventId = event.id;
    }

    if (!targetEventId) {
      return NextResponse.json({ error: 'ID de evento no válido.' }, { status: 400 });
    }

    // Verify the target event exists
    const eventExists = await prisma.event.findUnique({
      where: { id: targetEventId },
    });
    if (!eventExists) {
      return NextResponse.json({ error: 'Evento no encontrado en el sistema.' }, { status: 404 });
    }

    const countMode = isCountMode(eventExists.design);
    if (!countMode && (!guests || !Array.isArray(guests) || guests.length === 0)) {
      return NextResponse.json(
        { error: 'El ID de evento, nombre de la familia y lista de invitados son requeridos.' },
        { status: 400 }
      );
    }


    // Create a new RSVP entry if no rsvpId is provided
    const randomCode = Math.floor(1000 + Math.random() * 9000).toString(); // Generate random 4-digit verification code
    const newSlug = await ensureUniqueRsvpSlug(prisma.rsvp, familyName.trim());
    const rsvp = await prisma.rsvp.create({
      data: {
        eventId: targetEventId,
        slug: newSlug,
        familyName: familyName.trim(),
        invitedBy: countMode ? null : invitedBy?.trim() || null,
        invitationSent: invitationSent === true,
        contactPhone: contactPhone?.trim() || null,
        comments: comments?.trim() || null,
        verificationCode: randomCode,
        guests: {
          // En la confirmación por cantidad la familia nace sin integrantes.
          create: (countMode ? [] : guests ?? []).map((guest) => ({
            name: guest.name,
            isChild: guest.isChild || false,
            mealType: normalizeMealType(guest.mealType, guest.isChild || false),
            confirmed: guest.confirmed === true ? true : (guest.confirmed === false ? false : null),
          })),
        },
      },
    });

    return NextResponse.json({ success: true, rsvpId: rsvp.id });
  } catch (error) {
    console.error('Error saving RSVP with Prisma:', error);
    return NextResponse.json({ error: 'Error al guardar la confirmación.' }, { status: 500 });
  }
}
