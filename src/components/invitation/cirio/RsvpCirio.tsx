import RsvpForm from '@/components/RsvpForm';
import RsvpCountForm from '@/components/RsvpCountForm';
import { formatRsvpDeadline } from '@/lib/invitation/format';
import type { BlockProps } from '@/lib/invitation/types';
import { CirioSection } from './parts';

export default function RsvpCirio({ data }: { data: BlockProps['data'] }) {
  const { event, preloadedRsvp, rsvpMode } = data;
  return (
    <CirioSection id="rsvp">
      <h2 className="section-title">¿Nos acompañas?</h2>
      <p className="cirio-muted">Tu presencia es el mejor regalo.</p>
      {event.rsvpDeadline && (
        <p className="cirio-note">Confirma antes del {formatRsvpDeadline(event.rsvpDeadline)}.</p>
      )}
      <div className="cirio-form">
        {rsvpMode === 'count' ? (
          <RsvpCountForm rsvp={preloadedRsvp} rsvpPhone={event.rsvpPhone} celebrantName={event.celebrantName} />
        ) : (
          <RsvpForm eventId={event.id} slug={event.slug} rsvpPhone={event.rsvpPhone} preloadedRsvp={preloadedRsvp} />
        )}
      </div>
    </CirioSection>
  );
}
