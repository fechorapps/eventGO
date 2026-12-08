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
