import { formatRsvpDeadline } from '@/lib/invitation/format';
import type { BlockProps } from '@/lib/invitation/types';
import { texts } from './parts';

export default function FarewellCirio({ data }: { data: BlockProps['data'] }) {
  const { event } = data;
  return (
    <footer className="cirio-farewell">
      <div>
        <p className="cirio-farewell-text">{texts(data).farewell}</p>
        <p className="cirio-farewell-name">{event.celebrantName}</p>
        <p className="cirio-muted cirio-small">{formatRsvpDeadline(event.date)}</p>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element -- ornamento decorativo ya optimizado */}
      <img className="cirio-farewell-candle" src="/templates/cirio-de-dia/cirio.webp" alt="" aria-hidden="true" />
    </footer>
  );
}
