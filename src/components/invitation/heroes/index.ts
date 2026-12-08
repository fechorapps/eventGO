import type React from 'react';
import type { TemplateId } from '@/lib/invitation/design';
import type { BlockProps } from '@/lib/invitation/types';
import HeroBlock from '../blocks/HeroBlock';
import CirioHero from './CirioHero';

export const HEROES: Record<TemplateId, React.ComponentType<BlockProps>> = {
  clasico: HeroBlock,
  'cirio-de-dia': CirioHero,
  'estampita-florida': HeroBlock,
  'arco-dorado': HeroBlock,
  'aro-eucalipto': HeroBlock,
};
