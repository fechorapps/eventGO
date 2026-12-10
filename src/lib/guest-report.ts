import type { RsvpMode } from '@/lib/invitation/design';

// Datos de la lista de invitados para imprimir / guardar en PDF. Agrupa las
// familias en confirmadas, sin respuesta y no asistirán, igual en los dos
// modos de confirmación.

export interface ReportFamilyInput {
  id: number;
  familyName: string;
  contactPhone: string | null;
  comments: string | null;
  invitationSent: boolean;
  attending: boolean | null;
  guests: { name: string; isChild: boolean; confirmed: boolean | null }[];
}

export interface ReportRow {
  id: number;
  familyName: string;
  contactPhone: string | null;
  comments: string | null;
  invitationSent: boolean;
  adults: number;
  children: number;
  /** Por nombre: quienes van. Por cantidad: vacío (son invitados genéricos). */
  names: string[];
}

export interface GuestReport {
  totals: { people: number; adults: number; children: number; families: number; confirmed: number; pending: number; declined: number };
  confirmed: ReportRow[];
  pending: ReportRow[];
  declined: ReportRow[];
}

type Status = 'confirmed' | 'pending' | 'declined';

function statusOf(mode: RsvpMode, family: ReportFamilyInput): Status {
  if (mode === 'count') {
    return family.attending === true ? 'confirmed' : family.attending === false ? 'declined' : 'pending';
  }
  if (family.guests.some((g) => g.confirmed === true)) return 'confirmed';
  if (family.guests.length > 0 && family.guests.every((g) => g.confirmed === false)) return 'declined';
  return 'pending';
}

const byName = (a: ReportRow, b: ReportRow) => a.familyName.localeCompare(b.familyName, 'es');

export function buildGuestReport(mode: RsvpMode, families: ReportFamilyInput[]): GuestReport {
  const groups: Record<Status, ReportRow[]> = { confirmed: [], pending: [], declined: [] };

  for (const family of families) {
    const going = family.guests.filter((g) => g.confirmed === true);
    groups[statusOf(mode, family)].push({
      id: family.id,
      familyName: family.familyName,
      contactPhone: family.contactPhone,
      comments: family.comments,
      invitationSent: family.invitationSent,
      adults: going.filter((g) => !g.isChild).length,
      children: going.filter((g) => g.isChild).length,
      names: mode === 'names' ? going.map((g) => g.name) : [],
    });
  }

  const adults = groups.confirmed.reduce((n, r) => n + r.adults, 0);
  const children = groups.confirmed.reduce((n, r) => n + r.children, 0);
  return {
    totals: {
      people: adults + children,
      adults,
      children,
      families: families.length,
      confirmed: groups.confirmed.length,
      pending: groups.pending.length,
      declined: groups.declined.length,
    },
    confirmed: groups.confirmed.sort(byName),
    pending: groups.pending.sort(byName),
    declined: groups.declined.sort(byName),
  };
}
