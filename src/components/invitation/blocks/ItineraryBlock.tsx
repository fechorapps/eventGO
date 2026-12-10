import type { BlockProps } from '@/lib/invitation/types';

export default function ItineraryBlock({ data }: BlockProps) {
  const { event } = data;
  if (!event.itinerary || event.itinerary.length === 0) return null;

  return (
    <section className="section-card reveal" id="itinerary">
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
    </section>
  );
}
