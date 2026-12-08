import type React from 'react';
import Countdown from '@/components/Countdown';
import type { InvitationData } from '@/lib/invitation/types';
import type { TemplateId } from '@/lib/invitation/design';

export function heroPhoto({ event }: InvitationData): string | null {
  return event.heroBackgroundUrl || event.photos[0]?.url || null;
}

export function HeroShell({ id, children }: { id: TemplateId; children: React.ReactNode }) {
  return (
    <section className={`hero tpl-hero tpl-hero-${id}`}>
      <div className="section-content-shell">{children}</div>
    </section>
  );
}

export function Portrait({ data }: { data: InvitationData }) {
  const src = heroPhoto(data);
  if (!src) return null;
  // eslint-disable-next-line @next/next/no-img-element -- subida por el organizador, sin dimensiones conocidas
  return <img className="tpl-portrait" src={src} alt={data.event.celebrantName} />;
}

export function Ornament({ src, className }: { src: string; className: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- ornamento decorativo ya optimizado
  return <img className={className} src={src} alt="" aria-hidden="true" />;
}

/** Cita, cuenta regresiva e indicador de scroll: iguales en todas las portadas. */
export function HeroDetails({ data }: { data: InvitationData }) {
  const { event } = data;
  return (
    <>
      {event.quote && <p className="tpl-quote">&ldquo;{event.quote}&rdquo;</p>}
      <div className="tpl-countdown">
        <Countdown targetDate={event.date.toISOString()} />
      </div>
      <p className="tpl-scroll">Desliza para ver los detalles</p>
    </>
  );
}
