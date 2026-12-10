import type { DesignDocument } from './design';

/** Textos de la invitación que cada evento puede reescribir desde el admin. */
export interface InvitationTexts {
  familyIntro: string;
  giftsQuote: string;
  farewell: string;
}

export const TEXT_KEYS = ['familyIntro', 'giftsQuote', 'farewell'] as const satisfies readonly (keyof InvitationTexts)[];

export const TEXT_MAX = 400;

/** Plantillas cuyas secciones muestran estos textos (las demás no los usan). */
export const TEMPLATES_WITH_TEXTS = new Set<string>(['cirio-de-dia']);

export const TEXT_LABELS: Record<keyof InvitationTexts, string> = {
  familyIntro: 'Agradecimiento a papás y padrinos',
  giftsQuote: 'Frase de la mesa de regalos',
  farewell: 'Despedida',
};

export const DEFAULT_TEXTS: InvitationTexts = {
  familyIntro: 'Gracias por guiar mis pasos en la fe, acompañarme con amor y ser ejemplo en mi vida.',
  giftsQuote: 'Tu presencia es mi mejor regalo; si deseas tener un detalle conmigo, aquí te comparto mis sugerencias.',
  farewell: '¡Te espero con mucha ilusión!',
};

export function resolveTexts(design: Pick<DesignDocument, 'texts'>): InvitationTexts {
  return { ...DEFAULT_TEXTS, ...design.texts };
}
