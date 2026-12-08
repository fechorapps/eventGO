import { Bodoni_Moda, Jost } from 'next/font/google';
import type { TemplateId } from '@/lib/invitation/design';

// preload: false — solo se descargan las fuentes del template que se está viendo.
const bodoni = Bodoni_Moda({ subsets: ['latin'], style: ['normal', 'italic'], axes: ['opsz'], variable: '--font-tpl-display', preload: false });
const jost = Jost({ subsets: ['latin'], variable: '--font-tpl-body', preload: false });

export const TEMPLATE_FONTS: Record<TemplateId, string | undefined> = {
  clasico: undefined,
  'cirio-de-dia': `${bodoni.variable} ${jost.variable}`,
  'estampita-florida': undefined,
  'arco-dorado': undefined,
  'aro-eucalipto': undefined,
};
