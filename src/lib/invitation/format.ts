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

/** "Sábado 23 de enero de 2027", en la zona horaria del evento. */
export function formatLongDate(date: Date): string {
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat('es-MX', { timeZone: EVENT_TIME_ZONE, ...options }).format(date);
  const weekday = part({ weekday: 'long' });
  return `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)} ${part({ day: 'numeric' })} de ${part({ month: 'long' })} de ${part({ year: 'numeric' })}`;
}

/** Separa "12:00 h" o "2:00 pm" en número y unidad para mostrar la hora en grande. */
export function splitTime(time: string): { value: string; unit: string } {
  const trimmed = time.trim();
  const match = trimmed.match(/^(\d{1,2}:\d{2})\s*(.*)$/);
  return match ? { value: match[1], unit: match[2].trim() } : { value: trimmed, unit: '' };
}

/** Las indicaciones entre paréntesis al final de una dirección se muestran aparte. */
export function splitDirections(address: string): { address: string; directions: string | null } {
  const match = address.trim().match(/^(.*?)\s*\(([^()]+)\)\s*$/);
  return match ? { address: match[1], directions: match[2].trim() } : { address: address.trim(), directions: null };
}
