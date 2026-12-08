import type React from 'react';
import type { Prisma } from '@prisma/client';
import type RsvpForm from '@/components/RsvpForm';

export type InvitationEvent = Prisma.EventGetPayload<{
  include: { itinerary: true; photos: true; giftRegistries: true };
}>;

export interface InvitationData {
  event: InvitationEvent;
  preloadedRsvp: React.ComponentProps<typeof RsvpForm>['preloadedRsvp'];
  photoLikesByUrl: Record<string, number>;
}

export interface BlockProps {
  data: InvitationData;
}
