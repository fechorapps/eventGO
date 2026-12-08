export const EVENT_TIME_ZONE = 'America/Mexico_City';

export function formatEventDate(date: Date): string {
  return date.toLocaleDateString('es-MX', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: EVENT_TIME_ZONE,
  });
}

/** Fecha del evento partida en piezas, para la portada en columnas. */
export function formatDateParts(date: Date): { weekday: string; day: string; monthYear: string } {
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat('es-MX', { timeZone: EVENT_TIME_ZONE, ...options }).format(date);
  return {
    weekday: part({ weekday: 'long' }),
    day: part({ day: 'numeric' }),
    monthYear: `${part({ month: 'long' })} ${part({ year: 'numeric' })}`,
  };
}

export function formatEventTime(date: Date): string {
  return date.toLocaleTimeString('es-MX', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: EVENT_TIME_ZONE,
  });
}

export function eventHour(date: Date): number {
  const hourPart = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    hourCycle: 'h23',
    timeZone: EVENT_TIME_ZONE,
  })
    .formatToParts(date)
    .find((part) => part.type === 'hour')?.value;

  return hourPart !== undefined ? Number(hourPart) : date.getUTCHours();
}

export function formatRsvpDeadline(date: Date): string {
  return date.toLocaleDateString('es-MX', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: EVENT_TIME_ZONE,
  });
}
