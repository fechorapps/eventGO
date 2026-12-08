import type { BlockProps } from '@/lib/invitation/types';
import { formatEventDate } from '@/lib/invitation/format';
import { HeroDetails, HeroShell, Ornament, Portrait, heroPhoto } from './shared';

const ROSES = '/templates/estampita-florida/rosas.webp';

export default function EstampitaHero({ data }: BlockProps) {
  const { event } = data;
  return (
    <HeroShell id="estampita-florida">
      <Ornament className="tpl-roses tpl-roses-top" src={ROSES} />
      <Ornament className="tpl-roses tpl-roses-bottom" src={ROSES} />
      {heroPhoto(data) && (
        <div className="tpl-art">
          <Portrait data={data} />
        </div>
      )}
      <div className="tpl-copy">
        <p className="tpl-kicker">{event.subtitle || event.title}</p>
        <h1 className="hero-name">{event.celebrantName}</h1>
        <p>{formatEventDate(event.date)}</p>
        <HeroDetails data={data} />
      </div>
    </HeroShell>
  );
}
