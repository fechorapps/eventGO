import type React from 'react';
import type { TemplateId } from '@/lib/invitation/design';
import type { BlockProps } from '@/lib/invitation/types';
import FarewellCirio from './cirio/FarewellCirio';

/** Cierre propio de una plantilla; sin entrada, la página usa el pie genérico. */
export const FAREWELLS: Partial<Record<TemplateId, React.ComponentType<BlockProps>>> = {
  'cirio-de-dia': FarewellCirio,
};
