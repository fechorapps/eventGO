import type { AdminSession } from './session';

export type AdminAction =
  | 'events:list' // ver todos los eventos
  | 'events:create'
  | 'events:delete'
  | 'event:read'
  | 'event:update' // datos de la invitación: textos, horarios, lugares, regalos, fotos
  | 'event:design' // plantilla, tema, orden de secciones y slug
  | 'rsvps:manage' // familias, invitados y confirmaciones
  | 'seating:manage' // mesas
  | 'upload'
  | 'geocode'
  | 'access:manage'; // crear o quitar la contraseña de la familia

// Lo que la familia puede hacer, siempre dentro de su propio evento.
const EVENT_SCOPED: ReadonlySet<AdminAction> = new Set(['event:read', 'event:update', 'rsvps:manage']);
// Lo que no apunta a ningún evento y la familia necesita para editar.
const EVENT_ROLE_GLOBAL: ReadonlySet<AdminAction> = new Set(['upload', 'geocode']);

/**
 * Única regla de permisos del panel. `eventId` es el evento al que apunta la
 * operación, ya resuelto desde el rsvp, invitado o mesa cuando haga falta;
 * `null` si no se pudo resolver (que para la familia significa "no").
 */
export function can(session: AdminSession | null, action: AdminAction, eventId: number | null = null): boolean {
  if (!session) return false;
  if (session.role === 'owner') return true;
  if (EVENT_ROLE_GLOBAL.has(action)) return true;
  return EVENT_SCOPED.has(action) && eventId !== null && eventId === session.eventId;
}

/**
 * Al guardar el evento, la familia no cambia la dirección de la invitación
 * (slug) ni su apariencia: se conserva el slug actual y se descartan tema y
 * diseño, aunque el navegador los mande.
 */
export function scopeEventUpdate<T extends Record<string, unknown>>(
  session: AdminSession,
  body: T,
  current: { slug: string },
): T {
  if (session.role === 'owner') return body;
  const rest: Record<string, unknown> = { ...body, slug: current.slug };
  delete rest.theme;
  delete rest.design;
  return rest as T;
}
