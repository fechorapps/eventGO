import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BLOCK_TYPES,
  DEFAULT_DESIGN,
  InvalidDesignError,
  designFromRequest,
  isDefaultDesign,
  moveBlock,
  parseDesignDocument,
  toggleBlock,
} from '../src/lib/invitation/design';

test('basura devuelve el default', () => {
  for (const v of [null, undefined, 'x', 7, [], {}, { schemaVersion: 2, blocks: [] }])
    assert.deepEqual(parseDesignDocument(v), DEFAULT_DESIGN);
});

test('hero primero y encendido; descarta desconocidos y duplicados; faltantes al final apagados', () => {
  const d = parseDesignDocument({
    schemaVersion: 1,
    template: 'nope',
    blocks: [
      { type: 'rsvp', enabled: true },
      { type: 'hero', enabled: false },
      { type: 'rsvp', enabled: false },
      { type: 'zzz', enabled: true },
    ],
  });
  assert.equal(d.template, 'clasico');
  assert.deepEqual(d.blocks.slice(0, 2), [
    { type: 'hero', enabled: true },
    { type: 'rsvp', enabled: true },
  ]);
  assert.equal(d.blocks.length, BLOCK_TYPES.length);
  assert.ok(d.blocks.slice(2).every((b) => !b.enabled));
});

test('hero no se mueve ni se apaga; nada pasa por encima de él', () => {
  assert.deepEqual(toggleBlock(DEFAULT_DESIGN, 'hero'), DEFAULT_DESIGN);
  assert.deepEqual(moveBlock(DEFAULT_DESIGN, 'hero', 1), DEFAULT_DESIGN);
  assert.deepEqual(moveBlock(DEFAULT_DESIGN, 'photos', -1), DEFAULT_DESIGN);
  assert.deepEqual(moveBlock(DEFAULT_DESIGN, 'rsvp', 1), DEFAULT_DESIGN);
});

test('designFromRequest distingue ausente, null e inválido', () => {
  assert.equal(designFromRequest(undefined), undefined);
  assert.equal(designFromRequest(null), null);
  assert.throws(() => designFromRequest('x'), InvalidDesignError);
  assert.throws(() => designFromRequest({ schemaVersion: 2 }), InvalidDesignError);
});

test('isDefaultDesign detecta cambios de orden, visibilidad y template', () => {
  assert.equal(isDefaultDesign(DEFAULT_DESIGN), true);
  assert.equal(isDefaultDesign(toggleBlock(DEFAULT_DESIGN, 'gifts')), false);
  assert.equal(isDefaultDesign(moveBlock(DEFAULT_DESIGN, 'gifts', -1)), false);
  assert.equal(isDefaultDesign({ ...DEFAULT_DESIGN, template: 'cirio-de-dia' }), false);
});
