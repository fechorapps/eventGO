import type React from 'react';
import type { Prisma } from '@prisma/client';
import type RsvpForm from '@/components/RsvpForm';
import type { InvitationTexts } from './texts';
import type { RsvpMode } from './design';

// Sin adminPasswordHash: el cliente de Prisma lo omite siempre (src/lib/db.ts).
export type InvitationEvent = Prisma.EventGetPayload<{
  include: { itinerary: true; photos: true; giftRegistries: true };
  omit: { adminPasswordHash: true };
}>;

export interface InvitationData {
  event: InvitationEvent;
  preloadedRsvp: React.ComponentProps<typeof RsvpForm>['preloadedRsvp'];
  photoLikesByUrl: Record<string, number>;
  /** Textos ya resueltos con sus valores por omisión; los bloques clásicos no los usan. */
  texts?: InvitationTexts;
  /** Cómo confirma la familia; ausente = por nombre. */
  rsvpMode?: RsvpMode;
}

export interface BlockProps {
  data: InvitationData;
}
