import type React from 'react';
import type { BlockType, TemplateId } from '@/lib/invitation/design';
import type { BlockProps } from '@/lib/invitation/types';
import DressCodeCirio from './cirio/DressCodeCirio';
import FamilyCirio from './cirio/FamilyCirio';
import GiftsCirio from './cirio/GiftsCirio';
import LocationsCirio from './cirio/LocationsCirio';
import RsvpCirio from './cirio/RsvpCirio';

/** Secciones propias de una plantilla; las que no aparecen usan el bloque genérico. */
export const TEMPLATE_BLOCKS: Partial<Record<TemplateId, Partial<Record<BlockType, React.ComponentType<BlockProps>>>>> = {
  'cirio-de-dia': {
    family: FamilyCirio,
    locations: LocationsCirio,
    gifts: GiftsCirio,
    dressCode: DressCodeCirio,
    rsvp: RsvpCirio,
  },
};
