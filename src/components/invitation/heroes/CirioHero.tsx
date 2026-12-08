import type { BlockProps } from '@/lib/invitation/types';
import { formatEventDate } from '@/lib/invitation/format';
import { HeroDetails, HeroShell, Ornament, Portrait, heroPhoto } from './shared';

export default function CirioHero({ data }: BlockProps) {
  const { event } = data;
  return (
    <HeroShell id="cirio-de-dia">
      {heroPhoto(data) && (
        <div className="tpl-art">
          <Portrait data={data} />
        </div>
      )}
      <div className="tpl-copy">
        <div className="tpl-name-row">
          <div>
            <h1 className="hero-name">{event.celebrantName}</h1>
            <p className="tpl-kicker">{event.subtitle || event.title}</p>
            <p>{formatEventDate(event.date)}</p>
          </div>
          <Ornament className="tpl-candle" src="/templates/cirio-de-dia/cirio.webp" />
        </div>
        <HeroDetails data={data} />
      </div>
    </HeroShell>
  );
}
