import { Shirt } from 'lucide-react';
import type { BlockProps } from '@/lib/invitation/types';

export default function ItineraryBlock({ data }: BlockProps) {
  const { event } = data;
  const hasItinerary = event.itinerary && event.itinerary.length > 0;

  if (!hasItinerary && !event.dressCode) return null;

  return (
    <section className="section-card reveal" id="itinerary">
      {hasItinerary && (
        <>
          <span className="section-subtitle">El transcurso del día</span>
          <h2 className="section-title">Itinerario</h2>
          <div className="section-divider"><span className="divider-symbol">✦</span></div>
          <div className="timeline">
            {event.itinerary.map((item, idx) => (
              <div key={item.id || idx} className={`timeline-item reveal-item delay-${(idx % 5) + 1}`}>
                <div className="timeline-dot"></div>
                <div className="timeline-time">{item.time}</div>
                <div className="timeline-content">{item.activity}</div>
              </div>
            ))}
          </div>
          {event.dressCode && <div style={{ height: '3rem' }}></div>}
        </>
      )}

      {event.dressCode && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div className="dress-code-box">
            <Shirt size={24} style={{ color: 'var(--gold-dark)' }} />
            <h3 className="dress-code-title">Código de Vestimenta</h3>
            <p className="dress-code-text">{event.dressCode}</p>
          </div>
        </div>
      )}
    </section>
  );
}
