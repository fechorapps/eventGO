import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_DESIGN } from '../src/lib/invitation/design';
import { navItems, visibleBlocks } from '../src/lib/invitation/visibility';
import { makeInvitation } from './fixtures/invitation';

test('sin itinerario, vestimenta, familia ni fotos esos bloques no salen', () => {
  const data = makeInvitation({
    itinerary: [],
    dressCode: null,
    parents: null,
    godparents: null,
    photos: [],
    heroBackgroundUrl: null,
  });
  assert.deepEqual(visibleBlocks(DEFAULT_DESIGN, data), ['hero', 'locations', 'gifts', 'rsvp']);
});

test('el menú sigue el orden de los bloques', () => {
  assert.deepEqual(
    navItems(['hero', 'gifts', 'locations']).map((i) => i.id),
    ['gifts', 'ceremony']
  );
});
