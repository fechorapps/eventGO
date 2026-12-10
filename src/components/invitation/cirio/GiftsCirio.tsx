import CopyButton from '@/components/invitation/CopyButton';
import { formatClabe, registryUrl } from '@/lib/invitation/gifts';
import type { BlockProps } from '@/lib/invitation/types';
import { CirioSection, texts } from './parts';

export default function GiftsCirio({ data }: { data: BlockProps['data'] }) {
  const { event } = data;
  const registries = event.giftRegistries ?? [];
  const hasStoreNumber = registries.some((reg) => reg.registryNumber);

  return (
    <CirioSection id="gifts" garland>
      <h2 className="section-title">Mesa de regalos</h2>
      <p className="cirio-quote">&ldquo;{texts(data).giftsQuote}&rdquo;</p>

      {registries.map((reg) => {
        const href = registryUrl(reg);
        return (
          <div key={reg.id} className="cirio-card">
            <p className="cirio-store" style={reg.storeName === 'Liverpool' ? { color: '#A8004F' } : undefined}>{reg.storeName}</p>
            {reg.registryNumber && (
              <>
                <p className="cirio-muted cirio-small">Número de evento</p>
                <p className="cirio-registry-number">{reg.registryNumber}</p>
              </>
            )}
            {href && (
              <a className="cirio-btn" href={href} target="_blank" rel="noopener noreferrer">
                Ver la mesa en {reg.storeName}
              </a>
            )}
            {reg.registryNumber && (
              <div className="cirio-btn cirio-btn-line">
                <CopyButton value={reg.registryNumber} label="Copiar el número" />
              </div>
            )}
          </div>
        );
      })}
      {hasStoreNumber && <p className="cirio-note">En tienda, menciona el número de evento en caja.</p>}

      {event.giftEnvelope && (
        <p className="cirio-lead">También habrá un cofre en el salón para quien prefiera regalar un sobre.</p>
      )}

      {event.giftBankClabe && (
        <div className="cirio-card">
          <p className="cirio-people-title">Transferencia</p>
          {event.giftBankName && <p className="cirio-muted">{event.giftBankName}</p>}
          {event.giftBankOwner && <p>{event.giftBankOwner}</p>}
          <p className="cirio-muted cirio-small">CLABE</p>
          <p className="cirio-clabe">{formatClabe(event.giftBankClabe)}</p>
          <div className="cirio-btn cirio-btn-line">
            <CopyButton value={event.giftBankClabe} label="Copiar CLABE" />
          </div>
        </div>
      )}
    </CirioSection>
  );
}
