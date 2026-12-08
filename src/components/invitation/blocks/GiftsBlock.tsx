import { Gift } from 'lucide-react';
import CopyButton from '@/components/invitation/CopyButton';
import type { BlockProps } from '@/lib/invitation/types';

function formatClabe(value: string) {
  return (value.replace(/\D/g, '').match(/.{1,3}/g) || []).join(' ');
}

function getStoreColors(name: string) {
  switch (name) {
    case 'Liverpool':
      return { bg: '#e01e5a', text: '#FFF', border: '1px solid #c9114b' };
    case 'Sears':
      return { bg: '#0055a4', text: '#FFF', border: '1px solid #003d75' };
    case 'Amazon México':
      return { bg: '#232f3e', text: '#ff9900', border: '1px solid #ff9900' };
    case 'El Palacio de Hierro':
      return { bg: '#000000', text: '#d4af37', border: '1px solid #d4af37' };
    case 'Mercado Libre':
      return { bg: '#ffe600', text: '#2d3277', border: '1px solid #2d3277' };
    default:
      return { bg: 'var(--bg-accent)', text: 'var(--gold-dark)', border: 'var(--border-gold)' };
  }
}

export default function GiftsBlock({ data }: BlockProps) {
  const { event } = data;

  return (
    <section className="section-card reveal" id="gifts">
      <div className="location-icon" style={{ display: 'inline-block' }}>
        <Gift size={32} />
      </div>
      <span className="section-subtitle" style={{ marginTop: '0.5rem' }}>Muestras de Cariño</span>
      <h2 className="section-title">Mesa de Regalos</h2>

      <div className="section-divider">
        <span className="divider-symbol">✦</span>
      </div>

      <div className="gift-text">
        <p style={{ marginBottom: '1rem', fontSize: '1.05rem' }}>
          &ldquo;Tu presencia en este día especial es el mayor regalo que podemos recibir. Sin embargo, si deseas tener un detalle con {event.celebrantName}, te dejamos nuestras opciones de mesa de regalos o transferencias.&rdquo;
        </p>
        {event.giftEnvelope && (
          <p className="serif-italic" style={{ color: 'var(--gold-dark)', fontWeight: 500, fontSize: '1.2rem', marginBottom: '1.5rem' }}>
            ✨ Lluvia de Sobres: Contaremos con un cofre especial en el salón para depositar sus sobres con obsequios en efectivo.
          </p>
        )}
      </div>

      {/* Bank Info Box (Only if configured) */}
      {event.giftBankClabe && (
        <div className="bank-info-box">
          <h4 className="bank-info-title">Datos Bancarios para Transferencias</h4>
          {event.giftBankName && (
            <div className="bank-row">
              <span className="bank-label">Banco:</span>
              <span className="bank-value">{event.giftBankName}</span>
            </div>
          )}
          {event.giftBankOwner && (
            <div className="bank-row">
              <span className="bank-label">Titular:</span>
              <span className="bank-value">{event.giftBankOwner}</span>
            </div>
          )}
          <div className="bank-row">
            <span className="bank-label">CLABE Interbancaria:</span>
            <span className="bank-value">{formatClabe(event.giftBankClabe)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.6rem', color: 'var(--gold-dark)' }}>
            <CopyButton value={event.giftBankClabe} label="Copiar CLABE" />
          </div>
        </div>
      )}

      {/* Store Gift Registries (Mexico) */}
      {event.giftRegistries && event.giftRegistries.length > 0 && (
        <div style={{ marginTop: '2.5rem' }}>
          <h4 className="bank-info-title" style={{ marginBottom: '1.2rem' }}>Mesa de Regalo</h4>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '1.2rem' }}>
            {event.giftRegistries.map((reg, idx) => {
              const colors = getStoreColors(reg.storeName);

              // Construct destination URL: fallback to Liverpool list format if only number is provided
              let destinationUrl = reg.url || '';
              if (!destinationUrl && reg.storeName === 'Liverpool' && reg.registryNumber) {
                destinationUrl = `https://mesaderegalos.liverpool.com.mx/milistaderegalos/${reg.registryNumber}`;
              } else if (!destinationUrl && reg.storeName === 'Amazon México' && reg.registryNumber) {
                destinationUrl = `https://www.amazon.com.mx/s?k=${reg.registryNumber}`; // Amazon search fallback
              }

              return (
                <div
                  key={reg.id || idx}
                  style={{
                    background: colors.bg,
                    color: colors.text,
                    border: colors.border,
                    padding: '1.2rem 1.8rem',
                    borderRadius: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    minWidth: '200px',
                    boxShadow: '0 4px 10px rgba(0,0,0,0.05)',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                  }}
                  className="registry-card-hover"
                >
                  <span style={{ fontSize: '1.15rem', fontWeight: 'bold', letterSpacing: '0.05em' }}>
                    {reg.storeName}
                  </span>
                  {reg.registryNumber && (
                    <>
                      <span style={{ fontSize: '0.85rem', marginTop: '0.4rem', opacity: 0.9, fontWeight: 500 }}>
                        Código: <strong>{reg.registryNumber}</strong>
                      </span>
                      <CopyButton value={reg.registryNumber} label="Copiar el número" />
                    </>
                  )}
                  {destinationUrl && (
                    <a
                      href={destinationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="registry-button"
                      style={{
                        marginTop: '0.8rem',
                        background: colors.bg,
                        color: colors.text,
                        border: `1px solid ${colors.border.replace('1px solid ', '')}`,
                        boxShadow: '0 2px 10px rgba(0, 0, 0, 0.12)',
                        minWidth: '150px',
                      }}
                    >
                      Ver Mesa de Regalos
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
