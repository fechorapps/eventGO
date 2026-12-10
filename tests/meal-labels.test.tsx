import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import RsvpForm from '../src/components/RsvpForm';
import { MEAL_LABEL, MEAL_PLURAL_LABEL } from '../src/lib/meal';

test('los platillos se llaman menú adulto y menú niño', () => {
  assert.deepEqual(MEAL_LABEL, { ADULTO: 'Menú adulto', NINO: 'Menú niño' });
  assert.deepEqual(MEAL_PLURAL_LABEL, { ADULTO: 'Menús adulto', NINO: 'Menús niño' });
});

test('la confirmación ofrece menú adulto y menú niño, sin hamburguesa', () => {
  const html = renderToStaticMarkup(
    <RsvpForm
      eventId={1}
      slug="demo"
      preloadedRsvp={{ id: 1, slug: 'fam', familyName: 'Familia Prueba', guests: [{ name: 'Uno', isChild: false, confirmed: null }] }}
    />,
  ).replace(/<!-- -->/g, '');
  assert.match(html, /Menú adulto/);
  assert.match(html, /Menú niño/);
  assert.doesNotMatch(html, /Hamburguesa/i);
});
