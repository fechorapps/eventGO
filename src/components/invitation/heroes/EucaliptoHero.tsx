import type { BlockProps } from '@/lib/invitation/types';
import { formatDateParts, formatEventTime } from '@/lib/invitation/format';
import { HeroDetails, HeroShell, Ornament, Portrait } from './shared';

export default function EucaliptoHero({ data }: BlockProps) {
  const { event } = data;
  const { weekday, day, monthYear } = formatDateParts(event.date);
  return (
    <HeroShell id="aro-eucalipto">
      <div className="tpl-art tpl-wreath">
        <Ornament className="tpl-wreath-leaves" src="/templates/aro-eucalipto/aro.webp" />
        <Portrait data={data} />
      </div>
      <div className="tpl-copy">
        <p className="tpl-kicker">{event.subtitle || event.title}</p>
        <h1 className="hero-name">{event.celebrantName}</h1>
        <div className="tpl-date-columns">
          <span>{weekday}</span>
          <p><strong>{day}</strong><span>{monthYear}</span></p>
          <span>{event.churchTime || formatEventTime(event.date)}</span>
        </div>
        <HeroDetails data={data} />
      </div>
    </HeroShell>
  );
}
