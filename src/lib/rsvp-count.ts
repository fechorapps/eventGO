import { MEAL_ADULT, MEAL_CHILD, type MealType } from '@/lib/meal';

// Confirmación por cantidad: la familia solo dice cuántos adultos y cuántos
// niños menores de 12 van. Se guardan como invitados genéricos ("Adulto 1",
// "Niño 1"…) para que contadores, menús y mesas del panel sigan funcionando
// igual que con la confirmación por nombre.

export const COUNT_MAX = 30;
export const COMMENTS_MAX = 1000;

export interface CountGuest {
  name: string;
  isChild: boolean;
  mealType: MealType;
  confirmed: boolean;
}

export function guestsFromCounts(adults: number, children: number): CountGuest[] {
  const make = (n: number, isChild: boolean): CountGuest[] =>
    Array.from({ length: n }, (_, i) => ({
      name: `${isChild ? 'Niño' : 'Adulto'} ${i + 1}`,
      isChild,
      mealType: isChild ? MEAL_CHILD : MEAL_ADULT,
      confirmed: true,
    }));
  return [...make(adults, false), ...make(children, true)];
}

export function countsFromGuests(guests: { isChild: boolean; confirmed: boolean | null }[]) {
  const going = guests.filter((g) => g.confirmed === true);
  return { adults: going.filter((g) => !g.isChild).length, children: going.filter((g) => g.isChild).length };
}

export type CountReply =
  | { ok: true; attending: boolean; adults: number; children: number; comments: string }
  | { ok: false; error: string };

const isCount = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= 0 && (n as number) <= COUNT_MAX;

export function parseCountReply(body: unknown): CountReply {
  const b = (body ?? {}) as Record<string, unknown>;
  if (typeof b.attending !== 'boolean') return { ok: false, error: 'Indica si asistirán o no.' };
  const comments = typeof b.comments === 'string' ? b.comments.trim() : '';
  if (comments.length > COMMENTS_MAX) return { ok: false, error: 'El mensaje es demasiado largo.' };
  if (!b.attending) return { ok: true, attending: false, adults: 0, children: 0, comments };
  if (!isCount(b.adults) || !isCount(b.children)) {
    return { ok: false, error: `Indica cuántas personas van (de 0 a ${COUNT_MAX}).` };
  }
  if (b.adults + b.children === 0) return { ok: false, error: 'Indica cuántas personas asistirán.' };
  return { ok: true, attending: true, adults: b.adults, children: b.children, comments };
}
