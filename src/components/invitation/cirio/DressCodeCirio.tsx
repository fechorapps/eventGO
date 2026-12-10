import type { BlockProps } from '@/lib/invitation/types';
import { CirioSection } from './parts';

export default function DressCodeCirio({ data }: { data: BlockProps['data'] }) {
  const dressCode = data.event.dressCode?.trim();
  if (!dressCode) return null;

  return (
    <CirioSection id="dress-code">
      <h2 className="section-title">Código de vestimenta</h2>
      <p className="cirio-dress-code">{dressCode}</p>
    </CirioSection>
  );
}
