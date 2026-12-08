import { MapPin, Calendar, Church, Wine } from 'lucide-react';
import { eventHour as getEventHour, formatEventDate, formatEventTime } from '@/lib/invitation/format';
import type { BlockProps } from '@/lib/invitation/types';

function getGoogleMapsEmbedUrl(
  mapsUrl: string | null,
  address: string | null,
  name: string | null
): string {
  if (mapsUrl && (mapsUrl.includes('google.com/maps/embed') || mapsUrl.includes('output=embed'))) {
    return mapsUrl;
  }
  if (mapsUrl && mapsUrl.includes('?q=')) {
    try {
      const urlObj = new URL(mapsUrl);
      const q = urlObj.searchParams.get('q');
      if (q) return `https://maps.google.com/maps?q=${encodeURIComponent(q)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
    } catch {
      // Ignore malformed map urls and fallback to the address query below.
    }
  }
  const query = [name, address].filter(Boolean).join(', ');
  if (!query) return '';
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
}

export default function LocationsBlock({ data }: BlockProps) {
  const { event } = data;
  const formattedEventDate = formatEventDate(event.date);
  const eventTimeLabel = formatEventTime(event.date);
  const hideEventTime = getEventHour(event.date) >= 20;

  const churchEmbedUrl = getGoogleMapsEmbedUrl(event.churchMapsUrl, event.churchAddress, event.churchName);
  const hallEmbedUrl = getGoogleMapsEmbedUrl(event.hallMapsUrl, event.hallAddress, event.hallName);
  const locationsAreSame = event.locationsAreSame;

  return (
    <section className="section-card reveal" id="ceremony">
      <div className="section-content-shell">
        <span className="section-subtitle">¿Cuándo y Dónde?</span>
        <h2 className="section-title">Detalles del Evento</h2>

        <div className="section-divider">
          <span className="divider-symbol">✦</span>
        </div>

        <div className="event-schedule-banner">
          <Calendar className="location-icon" size={20} />
          <div className="event-schedule-copy">
            <span className="event-schedule-label">Fecha del evento</span>
            <span className="event-schedule-value">
              {formattedEventDate}
              {!hideEventTime && <span className="event-schedule-separator"> · </span>}
              {!hideEventTime && <span>{eventTimeLabel}</span>}
            </span>
          </div>
        </div>

        <div className={`location-grid ${locationsAreSame ? 'location-grid-single' : ''}`}>
          {/* Shared venue (only if ceremony and reception take place together) */}
          {locationsAreSame && event.churchName && (
            <div className="location-card location-card-featured">
              <div className="location-icon">
                <Church size={40} strokeWidth={1.5} />
              </div>
              <h3 className="location-title">Ceremonia y recepción</h3>
              <p className="location-name">{event.churchName}</p>
              {(event.churchTime || event.hallTime) && (
                <p className="location-time">
                  {event.churchTime && event.hallTime
                    ? `Ceremonia: ${event.churchTime} · Recepción: ${event.hallTime}`
                    : event.churchTime || event.hallTime}
                </p>
              )}
              {event.churchAddress && <p className="location-address">{event.churchAddress}</p>}
              {event.churchMapsUrl && (
                <a
                  href={event.churchMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-gold"
                  style={{ marginBottom: churchEmbedUrl ? '1rem' : 0 }}
                >
                  <MapPin size={16} />
                  Ver en Google Maps
                </a>
              )}

              {churchEmbedUrl && (
                <div className="embed-map-wrapper">
                  <iframe
                    src={churchEmbedUrl}
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen={false}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  ></iframe>
                </div>
              )}
            </div>
          )}

          {/* Church (Only if configured) */}
          {!locationsAreSame && event.churchName && (
            <div className="location-card">
              <div className="location-icon">
                <Church size={40} strokeWidth={1.5} />
              </div>
              <h3 className="location-title">Ceremonia</h3>
              <p className="location-name">{event.churchName}</p>
              {event.churchTime && <p className="location-time">{event.churchTime}</p>}
              {event.churchAddress && <p className="location-address">{event.churchAddress}</p>}
              {event.churchMapsUrl && (
                <a
                  href={event.churchMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline"
                  style={{ marginBottom: churchEmbedUrl ? '1rem' : 0 }}
                >
                  <MapPin size={16} />
                  Ver en Google Maps
                </a>
              )}

              {churchEmbedUrl && (
                <div className="embed-map-wrapper">
                  <iframe
                    src={churchEmbedUrl}
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen={false}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  ></iframe>
                </div>
              )}
            </div>
          )}

          {/* Reception (Only if configured) */}
          {!locationsAreSame && event.hallName && (
            <div className="location-card">
              <div className="location-icon">
                <Wine size={40} strokeWidth={1.5} />
              </div>
              <h3 className="location-title">Recepción</h3>
              <p className="location-name">{event.hallName}</p>
              {event.hallTime && <p className="location-time">{event.hallTime}</p>}
              {event.hallAddress && <p className="location-address">{event.hallAddress}</p>}
              {event.hallMapsUrl && (
                <a
                  href={event.hallMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-gold"
                  style={{ marginBottom: hallEmbedUrl ? '1rem' : 0 }}
                >
                  <MapPin size={16} />
                  Ver en Google Maps
                </a>
              )}

              {hallEmbedUrl && (
                <div className="embed-map-wrapper">
                  <iframe
                    src={hallEmbedUrl}
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen={false}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  ></iframe>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
