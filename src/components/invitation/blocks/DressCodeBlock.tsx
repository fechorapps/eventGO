import { Shirt } from 'lucide-react';
import type { BlockProps } from '@/lib/invitation/types';

export default function DressCodeBlock({ data }: BlockProps) {
  const dressCode = data.event.dressCode?.trim();
  if (!dressCode) return null;

  return (
    <section className="section-card reveal" id="dress-code">
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div className="dress-code-box">
          <Shirt size={24} style={{ color: 'var(--gold-dark)' }} aria-hidden="true" />
          <h2 className="dress-code-title">Código de vestimenta</h2>
          <p className="dress-code-text">{dressCode}</p>
        </div>
      </div>
    </section>
  );
}
