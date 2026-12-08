import RsvpForm from '@/components/RsvpForm';
import type { BlockProps } from '@/lib/invitation/types';

export default function RsvpBlock({ data }: BlockProps) {
  const { event, preloadedRsvp } = data;

  return (
    <section className="section-card reveal" id="rsvp">
      <div className="section-content-shell">
        <span className="section-subtitle">Confirmación de Asistencia</span>
        <h2 className="section-title">¿Nos Acompañas?</h2>

        <div className="section-divider">
          <span className="divider-symbol">✦</span>
        </div>

        {event.rsvpDeadline && (
          <p style={{ textAlign: 'center', marginBottom: '2.5rem', color: 'var(--text-muted)' }}>
            Por favor, confirma el número de asistentes de tu familia antes del <strong>
              {event.rsvpDeadline.toLocaleDateString('es-MX', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </strong>.
          </p>
        )}

        <RsvpForm eventId={event.id} slug={event.slug} rsvpPhone={event.rsvpPhone} preloadedRsvp={preloadedRsvp} />
      </div>
    </section>
  );
}
