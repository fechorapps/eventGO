import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import InvitationBlocks from '../src/components/invitation/InvitationBlocks';
import { DEFAULT_DESIGN, parseDesignDocument } from '../src/lib/invitation/design';
import { visibleBlocks } from '../src/lib/invitation/visibility';
import { makeInvitation } from './fixtures/invitation';

const text = (html: string) => html.replace(/<!-- -->/g, '');
const order = (doc: ReturnType<typeof parseDesignDocument>) => doc.blocks.map((b) => `${b.type}:${b.enabled ? 'on' : 'off'}`);

test('un diseño guardado sin el módulo de vestimenta lo recibe junto al itinerario y como estaba', () => {
  const on = parseDesignDocument({ schemaVersion: 1, template: 'clasico', blocks: [
    { type: 'hero', enabled: true }, { type: 'itinerary', enabled: true }, { type: 'gifts', enabled: true },
  ] });
  assert.deepEqual(order(on).slice(0, 4), ['hero:on', 'itinerary:on', 'dressCode:on', 'gifts:on']);

  const off = parseDesignDocument({ schemaVersion: 1, template: 'cirio-de-dia', blocks: [
    { type: 'hero', enabled: true }, { type: 'gifts', enabled: true }, { type: 'itinerary', enabled: false },
  ] });
  assert.deepEqual(order(off).slice(0, 4), ['hero:on', 'gifts:on', 'itinerary:off', 'dressCode:off']);
});

test('un diseño que ya trae el módulo de vestimenta conserva su lugar', () => {
  const doc = parseDesignDocument({ schemaVersion: 1, template: 'clasico', blocks: [
    { type: 'hero', enabled: true }, { type: 'dressCode', enabled: true }, { type: 'itinerary', enabled: false },
  ] });
  assert.deepEqual(order(doc).slice(0, 3), ['hero:on', 'dressCode:on', 'itinerary:off']);
});

test('la vestimenta es su propio módulo: sale solo si hay código, y el itinerario solo si hay pasos', () => {
  const onlyDress = makeInvitation({ itinerary: [], dressCode: 'Casual Formal' });
  const blocks = visibleBlocks(DEFAULT_DESIGN, onlyDress);
  assert.ok(blocks.includes('dressCode'));
  assert.ok(!blocks.includes('itinerary'));

  const noDress = makeInvitation({ dressCode: null });
  assert.ok(!visibleBlocks(DEFAULT_DESIGN, noDress).includes('dressCode'));
});

test('el módulo muestra el código de vestimenta en la plantilla clásica y en Cirio de día', () => {
  const data = makeInvitation({ dressCode: 'Casual Formal' });
  for (const template of ['clasico', 'cirio-de-dia'] as const) {
    const html = text(renderToStaticMarkup(<InvitationBlocks data={data} blocks={['dressCode']} template={template} />));
    assert.match(html, /id="dress-code"/, template);
    assert.match(html, /Código de vestimenta/, template);
    assert.match(html, /Casual Formal/, template);
  }
  const cirio = renderToStaticMarkup(<InvitationBlocks data={data} blocks={['dressCode']} template="cirio-de-dia" />);
  assert.match(cirio, /cirio-section/);
});

test('el itinerario ya no repite el código de vestimenta', () => {
  const data = makeInvitation({ dressCode: 'Casual Formal' });
  const html = text(renderToStaticMarkup(<InvitationBlocks data={data} blocks={['itinerary']} />));
  assert.match(html, /Itinerario/);
  assert.doesNotMatch(html, /Casual Formal/);
});
