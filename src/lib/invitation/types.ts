import type React from 'react';
import type { Prisma } from '@prisma/client';
import type RsvpForm from '@/components/RsvpForm';
import type { InvitationTexts } from './texts';

export type InvitationEvent = Prisma.EventGetPayload<{
  include: { itinerary: true; photos: true; giftRegistries: true };
}>;

export interface InvitationData {
  event: InvitationEvent;
  preloadedRsvp: React.ComponentProps<typeof RsvpForm>['preloadedRsvp'];
  photoLikesByUrl: Record<string, number>;
  /** Textos ya resueltos con sus valores por omisión; los bloques clásicos no los usan. */
  texts?: InvitationTexts;
}

export interface BlockProps {
  data: InvitationData;
}
