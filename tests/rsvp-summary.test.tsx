import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import RsvpForm from '../src/components/RsvpForm';

const guest = (name: string, isChild: boolean, confirmed: boolean | null) => ({ name, isChild, confirmed });

const render = (guests: ReturnType<typeof guest>[]) =>
  renderToStaticMarkup(
    <RsvpForm
      eventId={1}
      slug="demo"
      preloadedRsvp={{ id: 1, slug: 'fam', familyName: 'Familia Prueba', guests }}
    />
  ).replace(/<!-- -->/g, '');

test('el resumen cuenta solo a quienes asisten, separando menores de 12', () => {
  const html = render([
    guest('Uno', false, true),
    guest('Dos', false, true),
    guest('Tres', false, false),
    guest('Cuatro', true, true),
    guest('Cinco', true, null),
  ]);
  assert.match(html, /Adultos: <strong>2<\/strong>/);
  assert.match(html, /Niños menores de 12: <strong>1<\/strong>/);
});

test('cada niño de la lista se identifica como menor de 12', () => {
  const html = render([guest('Cuatro', true, null)]);
  assert.match(html, /Niño menor de 12/);
});
