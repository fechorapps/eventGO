import type React from 'react';
import type { BlockType } from '@/lib/invitation/design';
import type { BlockProps, InvitationData } from '@/lib/invitation/types';
import HeroBlock from './blocks/HeroBlock';
import PhotosBlock from './blocks/PhotosBlock';
import LocationsBlock from './blocks/LocationsBlock';
import ItineraryBlock from './blocks/ItineraryBlock';
import FamilyBlock from './blocks/FamilyBlock';
import GiftsBlock from './blocks/GiftsBlock';
import RsvpBlock from './blocks/RsvpBlock';

const BLOCK_COMPONENTS: Record<BlockType, React.ComponentType<BlockProps>> = {
  hero: HeroBlock,
  photos: PhotosBlock,
  locations: LocationsBlock,
  itinerary: ItineraryBlock,
  family: FamilyBlock,
  gifts: GiftsBlock,
  rsvp: RsvpBlock,
};

export default function InvitationBlocks({
  data,
  blocks,
}: {
  data: InvitationData;
  blocks: BlockType[];
}) {
  return (
    <>
      {blocks.map((type) => {
        const Component = BLOCK_COMPONENTS[type];
        return <Component key={type} data={data} />;
      })}
    </>
  );
}
