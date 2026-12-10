import type React from 'react';
import { MapPin } from 'lucide-react';
import { DEFAULT_TEXTS } from '@/lib/invitation/texts';
import type { InvitationData } from '@/lib/invitation/types';
import { splitTime } from '@/lib/invitation/format';

export const texts = (data: InvitationData) => data.texts ?? DEFAULT_TEXTS;

/** Sección de la plantilla: columna centrada sobre el papel, sin tarjeta. */
export function CirioSection({ id, garland, children }: { id: string; garland?: boolean; children: React.ReactNode }) {
  return (
    <section className="cirio-section reveal" id={id}>
      {garland && (
        // eslint-disable-next-line @next/next/no-img-element -- ornamento decorativo ya optimizado
        <img className="cirio-garland" src="/templates/cirio-de-dia/guirnalda.webp" alt="" aria-hidden="true" />
      )}
      {children}
    </section>
  );
}

export function BigTime({ time }: { time: string }) {
  const { value, unit } = splitTime(time);
  return (
    <p className="cirio-time">
      {value}
      {unit && <span className="cirio-time-unit">{unit}</span>}
    </p>
  );
}

export function MapEmbed({ url }: { url: string }) {
  if (!url) return null;
  return (
    <div className="cirio-map">
      <iframe src={url} width="100%" height="100%" style={{ border: 0 }} loading="lazy" referrerPolicy="no-referrer-when-downgrade" title="Mapa" />
    </div>
  );
}

export function MapsButton({ href, label }: { href: string | null; label: string }) {
  if (!href) return null;
  return (
    <a className="cirio-btn" href={href} target="_blank" rel="noopener noreferrer">
      <MapPin size={16} aria-hidden="true" />
      {label}
    </a>
  );
}
