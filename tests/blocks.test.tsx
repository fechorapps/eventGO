import test from 'node:test';
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import InvitationBlocks from '../src/components/invitation/InvitationBlocks';
import { makeInvitation } from './fixtures/invitation';

test('el render respeta orden y exclusión', () => {
  const html = renderToStaticMarkup(
    <InvitationBlocks data={makeInvitation()} blocks={['hero', 'gifts', 'locations']} />
  );
  assert.ok(html.indexOf('id="gifts"') < html.indexOf('id="ceremony"'));
  assert.ok(!html.includes('id="rsvp"'));
});

test('muestra horas de ceremonia y recepción y permite copiar el código', () => {
  const data = makeInvitation({ churchTime: '12:00', hallTime: '14:00', locationsAreSame: false });
  const html = renderToStaticMarkup(<InvitationBlocks data={data} blocks={['locations', 'gifts']} />);
  assert.ok(html.includes('12:00') && html.includes('14:00') && html.includes('Copiar el número'));
});
