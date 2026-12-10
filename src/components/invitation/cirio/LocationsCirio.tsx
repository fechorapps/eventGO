import { formatLongDate, splitDirections } from '@/lib/invitation/format';
import { mapsEmbedUrl } from '@/lib/invitation/maps';
import type { BlockProps } from '@/lib/invitation/types';
import { BigTime, CirioSection, MapEmbed, MapsButton } from './parts';

interface Venue {
  id: string;
  title: string;
  name: string;
  time: string | null;
  address: string | null;
  mapsUrl: string | null;
  buttonLabel: string;
  note: string;
}

function VenueSection({ venue, date }: { venue: Venue; date: string }) {
  const { address, directions } = splitDirections(venue.address ?? '');
  return (
    <CirioSection id={venue.id}>
      <div className="cirio-venue">
        <h2 className="section-title">{venue.title}</h2>
        <p className="cirio-muted">{date}</p>
        {venue.time && <BigTime time={venue.time} />}
        <div className="cirio-rule" />
        <p className="cirio-venue-name">{venue.name}</p>
        {address && <p className="cirio-muted">{address}</p>}
        {directions && (
          <p className="cirio-directions"><b>Cómo llegar:</b> {directions}</p>
        )}
        <MapEmbed url={mapsEmbedUrl(venue.mapsUrl, venue.address, venue.name)} />
        <MapsButton href={venue.mapsUrl} label={venue.buttonLabel} />
        <p className="cirio-note">{venue.note}</p>
      </div>
    </CirioSection>
  );
}

export default function LocationsCirio({ data }: { data: BlockProps['data'] }) {
  const { event } = data;
  const date = formatLongDate(event.date);

  if (event.locationsAreSame) {
    if (!event.churchName) return null;
    const time = event.churchTime || event.hallTime;
    return (
      <VenueSection
        date={date}
        venue={{
          id: 'ceremony',
          title: 'Ceremonia y recepción',
          name: event.churchName,
          time,
          address: event.churchAddress,
          mapsUrl: event.churchMapsUrl,
          buttonLabel: 'Abrir el lugar en Google Maps',
          note: event.hallTime ? `Recepción a las ${event.hallTime}.` : 'Te sugerimos llegar 15 minutos antes.',
        }}
      />
    );
  }

  return (
    <>
      {event.churchName && (
        <VenueSection
          date={date}
          venue={{
            id: 'ceremony',
            title: 'Ceremonia religiosa',
            name: event.churchName,
            time: event.churchTime,
            address: event.churchAddress,
            mapsUrl: event.churchMapsUrl,
            buttonLabel: 'Abrir la misa en Google Maps',
            note: 'Te sugerimos llegar 15 minutos antes.',
          }}
        />
      )}
      {event.hallName && (
        <VenueSection
          date={date}
          venue={{
            id: 'reception',
            title: 'Recepción',
            name: event.hallName,
            time: event.hallTime,
            address: event.hallAddress,
            mapsUrl: event.hallMapsUrl,
            buttonLabel: 'Abrir la recepción en Google Maps',
            note: '¡A celebrar juntos!',
          }}
        />
      )}
    </>
  );
}
