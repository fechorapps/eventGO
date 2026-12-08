import { Bodoni_Moda, Jost, Italianno, Libre_Caslon_Text, Great_Vibes, Lora, Alex_Brush, EB_Garamond } from 'next/font/google';
import type { TemplateId } from '@/lib/invitation/design';

// preload: false — solo se descargan las fuentes del template que se está viendo.
const bodoni = Bodoni_Moda({ subsets: ['latin'], style: ['normal', 'italic'], axes: ['opsz'], variable: '--font-tpl-display', preload: false });
const jost = Jost({ subsets: ['latin'], variable: '--font-tpl-body', preload: false });
const italianno = Italianno({ subsets: ['latin'], weight: '400', variable: '--font-tpl-display', preload: false });
const caslon = Libre_Caslon_Text({ subsets: ['latin'], weight: ['400', '700'], style: ['normal', 'italic'], variable: '--font-tpl-body', preload: false });
const greatVibes = Great_Vibes({ subsets: ['latin'], weight: '400', variable: '--font-tpl-display', preload: false });
const lora = Lora({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--font-tpl-body', preload: false });
const alexBrush = Alex_Brush({ subsets: ['latin'], weight: '400', variable: '--font-tpl-display', preload: false });
const garamond = EB_Garamond({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--font-tpl-body', preload: false });

export const TEMPLATE_FONTS: Record<TemplateId, string | undefined> = {
  clasico: undefined,
  'cirio-de-dia': `${bodoni.variable} ${jost.variable}`,
  'estampita-florida': `${italianno.variable} ${caslon.variable}`,
  'arco-dorado': `${greatVibes.variable} ${lora.variable}`,
  'aro-eucalipto': `${alexBrush.variable} ${garamond.variable}`,
};
