import type { BlockType, DesignDocument } from './design';
import type { InvitationData } from './types';

export interface InvitationNavItem {
  id: string;
  label: string;
  className?: string;
}

export function parseNames(str: string | null): string[] {
  if (!str) return [];
  return str.split(',').map((name) => name.trim()).filter(Boolean);
}

function hasBlockContent(type: BlockType, data: InvitationData): boolean {
  const { event } = data;
  switch (type) {
    case 'photos':
      return event.photos.length > 0 || Boolean(event.heroBackgroundUrl);
    case 'itinerary':
      return event.itinerary.length > 0;
    case 'dressCode':
      return Boolean(event.dressCode?.trim());
    case 'family':
      return parseNames(event.parents).length > 0 || parseNames(event.godparents).length > 0;
    case 'hero':
    case 'locations':
    case 'gifts':
    case 'rsvp':
      return true;
  }
}

export function visibleBlocks(doc: DesignDocument, data: InvitationData): BlockType[] {
  return doc.blocks
    .filter((block) => block.enabled && hasBlockContent(block.type, data))
    .map((block) => block.type);
}

const NAV_MAP: Partial<Record<BlockType, InvitationNavItem>> = {
  locations: { id: 'ceremony', label: 'Ubicación' },
  itinerary: { id: 'itinerary', label: 'Itinerario' },
  family: { id: 'family', label: 'Familia' },
  gifts: { id: 'gifts', label: 'Regalos' },
  rsvp: { id: 'rsvp', label: 'Confirmar', className: 'nav-btn-rsvp' },
};

export function navItems(blocks: BlockType[]): InvitationNavItem[] {
  const result: InvitationNavItem[] = [];
  for (const block of blocks) {
    const item = NAV_MAP[block];
    if (item) {
      result.push(item);
    }
  }
  return result;
}
