import type React from 'react';
import type { BlockType, TemplateId } from '@/lib/invitation/design';
import type { BlockProps, InvitationData } from '@/lib/invitation/types';
import HeroBlock from './blocks/HeroBlock';
import { HEROES } from './heroes';
import { TEMPLATE_BLOCKS } from './template-blocks';
import PhotosBlock from './blocks/PhotosBlock';
import LocationsBlock from './blocks/LocationsBlock';
import ItineraryBlock from './blocks/ItineraryBlock';
import DressCodeBlock from './blocks/DressCodeBlock';
import FamilyBlock from './blocks/FamilyBlock';
import GiftsBlock from './blocks/GiftsBlock';
import RsvpBlock from './blocks/RsvpBlock';

const BLOCK_COMPONENTS: Record<BlockType, React.ComponentType<BlockProps>> = {
  hero: HeroBlock,
  photos: PhotosBlock,
  locations: LocationsBlock,
  itinerary: ItineraryBlock,
  dressCode: DressCodeBlock,
  family: FamilyBlock,
  gifts: GiftsBlock,
  rsvp: RsvpBlock,
};

export default function InvitationBlocks({
  data,
  blocks,
  template = 'clasico',
}: {
  data: InvitationData;
  blocks: BlockType[];
  template?: TemplateId;
}) {
  return (
    <>
      {blocks.map((type) => {
        const Component =
          type === 'hero' ? HEROES[template] : TEMPLATE_BLOCKS[template]?.[type] ?? BLOCK_COMPONENTS[type];
        return <Component key={type} data={data} />;
      })}
    </>
  );
}
