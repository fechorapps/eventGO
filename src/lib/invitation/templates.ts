import type React from 'react';
import type { TemplateId } from './design';

export interface TemplatePalette {
  ink: string;
  muted: string;
  paper: string;
  soft: string;
  accent: string;
  line: string;
}

const p = (ink: string, muted: string, paper: string, soft: string, accent: string, line: string): TemplatePalette =>
  ({ ink, muted, paper, soft, accent, line });

export const TEMPLATES: Record<TemplateId, { name: string; palette: TemplatePalette | null }> = {
  clasico: { name: 'Clásico', palette: null },
  'cirio-de-dia': { name: 'Cirio de día', palette: p('#2F2A22', '#6A6050', '#FFFDF8', '#F4EFE2', '#6E5120', '#C9A864') },
  'estampita-florida': { name: 'Estampita florida', palette: p('#3F3026', '#74625A', '#FFFDF8', '#FBEFEC', '#8A3B4A', '#C9A054') },
  'arco-dorado': { name: 'Arco dorado y mariposas', palette: p('#43331C', '#756446', '#FDF9F0', '#F7EED9', '#80591A', '#C29A45') },
  'aro-eucalipto': { name: 'Aro de eucalipto', palette: p('#35382F', '#686C5E', '#FFFDF8', '#F1F3EA', '#4F6347', '#B8923F') },
};

/**
 * Variables CSS del template. Se declaran también los alias sin prefijo
 * (--gold-dark, --text-dark…) porque :root los resuelve antes de llegar aquí.
 */
export function templateStyle(id: TemplateId): React.CSSProperties | null {
  const palette = TEMPLATES[id].palette;
  if (!palette) return null;
  const { ink, muted, paper, soft, accent, line } = palette;

  return {
    '--color-bg-primary': paper,
    '--color-bg-accent': soft,
    '--bg-accent': soft,
    '--color-text-dark': ink,
    '--text-dark': ink,
    '--color-text-muted': muted,
    '--text-muted': muted,
    '--color-gold-dark': accent,
    '--gold-dark': accent,
    '--color-gold-medium': line,
    '--gold-medium': line,
    '--color-gold-light': soft,
    '--color-color-primary': accent,
    '--color-color-primary-dark': accent,
    '--color-color-primary-light': soft,
    '--color-gold-gradient': `linear-gradient(0deg, ${accent}, ${accent})`,
    '--tpl-paper': paper,
    '--tpl-line': line,
  } as React.CSSProperties;
}
