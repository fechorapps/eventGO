import type { BlockProps } from '@/lib/invitation/types';
import { formatEventDate } from '@/lib/invitation/format';
import { HeroDetails, HeroShell, Ornament, Portrait } from './shared';

const BUTTERFLIES = '/templates/arco-dorado/mariposas.svg';

export default function ArcoHero({ data }: BlockProps) {
  const { event } = data;
  return (
    <HeroShell id="arco-dorado">
      <div className="tpl-art">
        <svg className="tpl-cross" width="22" height="32" viewBox="0 0 22 32" aria-hidden="true">
          <path d="M11 2V30M2 11H20" stroke="var(--tpl-line)" strokeWidth="4" strokeLinecap="round" />
        </svg>
        <p className="tpl-title">{event.subtitle || event.title}</p>
        <h1 className="hero-name">{event.celebrantName}</h1>
        <Ornament className="tpl-butterflies" src={BUTTERFLIES} />
        <Portrait data={data} />
      </div>
      <div className="tpl-copy">
        <p className="tpl-date">{formatEventDate(event.date)}</p>
        <HeroDetails data={data} />
      </div>
    </HeroShell>
  );
}
