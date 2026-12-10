import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildGuestReport } from '../src/lib/guest-report';
import { guestsFromCounts } from '../src/lib/rsvp-count';

const fam = (id: number, familyName: string, extra: Record<string, unknown> = {}) => ({
  id,
  familyName,
  contactPhone: null as string | null,
  comments: null as string | null,
  invitationSent: false,
  attending: null as boolean | null,
  guests: [] as { name: string; isChild: boolean; confirmed: boolean | null }[],
  ...extra,
});

test('por cantidad: separa confirmadas, sin respuesta y no asistirán, con totales', () => {
  const report = buildGuestReport('count', [
    fam(1, 'Familia Beta', { attending: true, guests: guestsFromCounts(2, 1), comments: '¡Felicidades!' }),
    fam(2, 'Familia Alfa', { attending: true, guests: guestsFromCounts(3, 0) }),
    fam(3, 'Familia Gama', { invitationSent: true }),
    fam(4, 'Familia Delta', { attending: false, comments: 'Fuera de la ciudad' }),
  ]);
  assert.deepEqual(report.totals, { people: 6, adults: 5, children: 1, families: 4, confirmed: 2, pending: 1, declined: 1 });
  assert.deepEqual(report.confirmed.map((r) => [r.familyName, r.adults, r.children]), [
    ['Familia Alfa', 3, 0],
    ['Familia Beta', 2, 1],
  ]);
  assert.deepEqual(report.pending.map((r) => [r.familyName, r.invitationSent]), [['Familia Gama', true]]);
  assert.deepEqual(report.declined.map((r) => [r.familyName, r.comments]), [['Familia Delta', 'Fuera de la ciudad']]);
});

test('por nombre: una familia confirma si al menos uno va, y se listan quienes van', () => {
  const report = buildGuestReport('names', [
    fam(1, 'Familia Uno', {
      guests: [
        { name: 'Ana', isChild: false, confirmed: true },
        { name: 'Beto', isChild: true, confirmed: true },
        { name: 'Caro', isChild: false, confirmed: false },
      ],
    }),
    fam(2, 'Familia Dos', { guests: [{ name: 'Dani', isChild: false, confirmed: null }] }),
    fam(3, 'Familia Tres', { guests: [{ name: 'Eli', isChild: false, confirmed: false }] }),
  ]);
  assert.deepEqual(report.totals, { people: 2, adults: 1, children: 1, families: 3, confirmed: 1, pending: 1, declined: 1 });
  assert.deepEqual(report.confirmed[0].names, ['Ana', 'Beto']);
  assert.equal(report.pending[0].familyName, 'Familia Dos');
  assert.equal(report.declined[0].familyName, 'Familia Tres');
});
