import { TEXT_KEYS, TEXT_MAX, type InvitationTexts } from './texts';

export const BLOCK_TYPES = [
  'hero',
  'photos',
  'locations',
  'itinerary',
  'dressCode',
  'family',
  'gifts',
  'rsvp',
] as const;

export type BlockType = (typeof BLOCK_TYPES)[number];

export const TEMPLATE_IDS = [
  'clasico',
  'cirio-de-dia',
  'estampita-florida',
  'arco-dorado',
  'aro-eucalipto',
] as const;

export type TemplateId = (typeof TEMPLATE_IDS)[number];

export interface BlockSetting {
  type: BlockType;
  enabled: boolean;
}

export interface DesignDocument {
  schemaVersion: 1;
  template: TemplateId;
  blocks: BlockSetting[];
  /** Título de la pestaña del navegador; si falta se arma con tipo y nombre. */
  pageTitle?: string;
  /** Textos que reescriben los de la plantilla; los ausentes usan el valor por omisión. */
  texts?: Partial<InvitationTexts>;
  /**
   * Cómo confirma la familia: 'names' marca a cada integrante que el
   * organizador dio de alta; 'count' solo dice cuántos adultos y niños van.
   * Ausente = 'names', como siempre.
   */
  rsvpMode?: RsvpMode;
}

export type RsvpMode = 'names' | 'count';

export function rsvpModeOf(doc: DesignDocument): RsvpMode {
  return doc.rsvpMode ?? 'names';
}

export const PAGE_TITLE_MAX = 120;

function parseTexts(value: unknown): Partial<InvitationTexts> | undefined {
  if (!isRecord(value)) return undefined;
  const texts: Partial<InvitationTexts> = {};
  for (const key of TEXT_KEYS) {
    const raw = value[key];
    if (typeof raw !== 'string') continue;
    const text = raw.trim().slice(0, TEXT_MAX);
    if (text) texts[key] = text;
  }
  return Object.keys(texts).length > 0 ? texts : undefined;
}

function parsePageTitle(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const title = value.trim().slice(0, PAGE_TITLE_MAX);
  return title || undefined;
}

export class InvalidDesignError extends Error {
  constructor(message = 'Diseño inválido') {
    super(message);
    this.name = 'InvalidDesignError';
  }
}

const BLOCK_TYPE_SET = new Set<string>(BLOCK_TYPES);
const TEMPLATE_ID_SET = new Set<string>(TEMPLATE_IDS);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isBlockType(value: unknown): value is BlockType {
  return typeof value === 'string' && BLOCK_TYPE_SET.has(value);
}

function isTemplateId(value: unknown): value is TemplateId {
  return typeof value === 'string' && TEMPLATE_ID_SET.has(value);
}

export const DEFAULT_DESIGN: DesignDocument = {
  schemaVersion: 1,
  template: 'clasico',
  blocks: BLOCK_TYPES.map((type) => ({ type, enabled: true })),
};

function cloneDefaultDesign(): DesignDocument {
  return {
    schemaVersion: 1,
    template: DEFAULT_DESIGN.template,
    blocks: DEFAULT_DESIGN.blocks.map((block) => ({ ...block })),
  };
}

/**
 * Normalizes any persisted or untrusted value into a valid DesignDocument so
 * a public invitation page never fails to render due to malformed JSON.
 */
export function parseDesignDocument(value: unknown): DesignDocument {
  if (!isRecord(value) || value.schemaVersion !== 1 || !Array.isArray(value.blocks)) {
    return cloneDefaultDesign();
  }

  const template: TemplateId = isTemplateId(value.template) ? value.template : 'clasico';
  const seen = new Set<BlockType>(['hero']);
  const blocks: BlockSetting[] = [{ type: 'hero', enabled: true }];

  for (const raw of value.blocks) {
    if (!isRecord(raw) || !isBlockType(raw.type) || seen.has(raw.type)) {
      continue;
    }
    seen.add(raw.type);
    blocks.push({ type: raw.type, enabled: raw.enabled === true });
  }

  // Un módulo nuevo o ausente en un diseño guardado se añade al final apagado.
  for (const type of BLOCK_TYPES) {
    if (!seen.has(type) && type !== 'dressCode') {
      blocks.push({ type, enabled: false });
    }
  }
  // La vestimenta antes iba dentro del itinerario: un diseño guardado sin su
  // módulo lo recibe justo después del itinerario y prendido igual que él,
  // para que la invitación siga mostrando lo mismo.
  if (!seen.has('dressCode')) {
    const at = blocks.findIndex((block) => block.type === 'itinerary');
    blocks.splice(at + 1, 0, { type: 'dressCode', enabled: blocks[at].enabled });
  }

  const pageTitle = parsePageTitle(value.pageTitle);
  const texts = parseTexts(value.texts);
  const rsvpMode = value.rsvpMode === 'count' ? 'count' : undefined;
  return {
    schemaVersion: 1,
    template,
    blocks,
    ...(pageTitle ? { pageTitle } : {}),
    ...(texts ? { texts } : {}),
    ...(rsvpMode ? { rsvpMode } : {}),
  };
}

export function isDefaultDesign(doc: DesignDocument): boolean {
  if (doc.schemaVersion !== 1 || doc.template !== DEFAULT_DESIGN.template || doc.pageTitle || doc.texts || doc.rsvpMode) {
    return false;
  }
  if (doc.blocks.length !== DEFAULT_DESIGN.blocks.length) {
    return false;
  }
  return doc.blocks.every((block, index) => {
    const def = DEFAULT_DESIGN.blocks[index];
    return block.type === def.type && block.enabled === def.enabled;
  });
}

export function moveBlock(doc: DesignDocument, type: BlockType, delta: -1 | 1): DesignDocument {
  if (type === 'hero') {
    return doc;
  }

  const index = doc.blocks.findIndex((block) => block.type === type);
  if (index === -1) {
    return doc;
  }

  const target = index + delta;
  if (target < 1 || target >= doc.blocks.length) {
    return doc;
  }

  const nextBlocks = doc.blocks.map((block) => ({ ...block }));
  const current = nextBlocks[index];
  nextBlocks[index] = nextBlocks[target];
  nextBlocks[target] = current;

  return {
    ...doc,
    blocks: nextBlocks,
  };
}

export function toggleBlock(doc: DesignDocument, type: BlockType): DesignDocument {
  if (type === 'hero') {
    return doc;
  }

  return {
    ...doc,
    blocks: doc.blocks.map((block) =>
      block.type === type ? { ...block, enabled: !block.enabled } : { ...block }
    ),
  };
}

/**
 * Parses a request body's `design` field while preserving the distinction
 * between omitted (`undefined`), reset to classic (`null`), and invalid input.
 */
export function designFromRequest(value: unknown): DesignDocument | null | undefined {
  if (value === undefined) {
    return undefined;
  }
  if (value === null) {
    return null;
  }
  if (!isRecord(value) || value.schemaVersion !== 1 || !Array.isArray(value.blocks)) {
    throw new InvalidDesignError('El formato del diseño es inválido.');
  }
  if (value.template !== undefined && !isTemplateId(value.template)) {
    throw new InvalidDesignError('La plantilla seleccionada no es válida.');
  }
  for (const item of value.blocks) {
    if (!isRecord(item) || typeof item.type !== 'string' || typeof item.enabled !== 'boolean') {
      throw new InvalidDesignError('La configuración de bloques es inválida.');
    }
  }

  return parseDesignDocument(value);
}
