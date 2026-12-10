import assert from 'node:assert/strict';
import { test } from 'node:test';
import { countsFromGuests, guestsFromCounts, parseCountReply, COUNT_MAX } from '../src/lib/rsvp-count';
import { parseDesignDocument, rsvpModeOf } from '../src/lib/invitation/design';

test('la cantidad se convierte en invitados con su platillo', () => {
  assert.deepEqual(guestsFromCounts(2, 1), [
    { name: 'Adulto 1', isChild: false, mealType: 'ADULTO', confirmed: true },
    { name: 'Adulto 2', isChild: false, mealType: 'ADULTO', confirmed: true },
    { name: 'Niño 1', isChild: true, mealType: 'NINO', confirmed: true },
  ]);
  assert.deepEqual(guestsFromCounts(0, 0), []);
});

test('de los invitados se recupera la cantidad', () => {
  assert.deepEqual(countsFromGuests(guestsFromCounts(3, 2)), { adults: 3, children: 2 });
  assert.deepEqual(countsFromGuests([{ isChild: false, confirmed: false }]), { adults: 0, children: 0 });
});

test('la respuesta de la familia se valida', () => {
  assert.deepEqual(parseCountReply({ attending: true, adults: 2, children: 1, comments: '  ¡Felicidades!  ' }), {
    ok: true,
    attending: true,
    adults: 2,
    children: 1,
    comments: '¡Felicidades!',
  });
  // Si no va, los contadores no importan.
  assert.deepEqual(parseCountReply({ attending: false, adults: 4, children: 2 }), {
    ok: true,
    attending: false,
    adults: 0,
    children: 0,
    comments: '',
  });
  assert.equal(parseCountReply({ attending: true, adults: 0, children: 0 }).ok, false);
  assert.equal(parseCountReply({ attending: true, adults: 0, children: 2 }).ok, true);
  assert.equal(parseCountReply({ attending: true, adults: -1, children: 2 }).ok, false);
  assert.equal(parseCountReply({ attending: true, adults: 1.5, children: 0 }).ok, false);
  assert.equal(parseCountReply({ attending: true, adults: COUNT_MAX + 1, children: 0 }).ok, false);
  assert.equal(parseCountReply({ adults: 1, children: 0 }).ok, false);
  assert.equal(parseCountReply({ attending: true, adults: 1, children: 0, comments: 'x'.repeat(1001) }).ok, false);
});

test('el modo de confirmación se elige por evento y por defecto es por nombre', () => {
  assert.equal(rsvpModeOf(parseDesignDocument(null)), 'names');
  assert.equal(rsvpModeOf(parseDesignDocument({ schemaVersion: 1, blocks: [], template: 'cirio-de-dia', rsvpMode: 'count' })), 'count');
  assert.equal(rsvpModeOf(parseDesignDocument({ schemaVersion: 1, blocks: [], rsvpMode: 'otra-cosa' })), 'names');
});

test('en modo por cantidad la invitación pide adultos y niños, sin integrantes ni lado', async () => {
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { default: RsvpCirio } = await import('../src/components/invitation/cirio/RsvpCirio');
  const { makeInvitation } = await import('./fixtures/invitation');
  const data = makeInvitation();
  const rsvp = { id: 1, slug: 'fam-prueba', familyName: 'Familia Prueba', attending: null, guests: [] };
  const html = renderToStaticMarkup(RsvpCirio({ data: { ...data, rsvpMode: 'count', preloadedRsvp: rsvp } })).replace(/<!-- -->/g, '');
  assert.match(html, /Familia Prueba/);
  assert.match(html, /Sí, asistiré/);
  assert.match(html, /No podré ir/);
  assert.match(html, /Confirmar asistencia/);
  assert.doesNotMatch(html, /Invitados por|Miembros de la familia/);

  const nombres = renderToStaticMarkup(RsvpCirio({ data: { ...data, preloadedRsvp: { ...rsvp, guests: [{ id: 1, name: 'Ana', isChild: false, mealType: 'ADULTO', confirmed: null }] } } }));
  assert.match(nombres, /Invitados por/);
});

test('ya confirmada, la familia ve su resumen y puede cambiarlo', async () => {
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { default: RsvpCountForm } = await import('../src/components/RsvpCountForm');
  const { createElement } = await import('react');
  const html = renderToStaticMarkup(
    createElement(RsvpCountForm, {
      celebrantName: 'Ana Prueba',
      rsvp: { slug: 'f', familyName: 'Familia Prueba', attending: true, guests: guestsFromCounts(2, 1) },
    }),
  ).replace(/<!-- -->/g, '');
  assert.match(html, /Adultos: <strong>2<\/strong> · Niños menores de 12: <strong>1<\/strong>/);
  assert.match(html, /Cambiar mi respuesta/);
});
