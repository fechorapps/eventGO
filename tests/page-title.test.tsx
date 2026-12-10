import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import DesignEditor from '../src/components/admin/DesignEditor';
import { DEFAULT_DESIGN, isDefaultDesign, parseDesignDocument } from '../src/lib/invitation/design';
import { invitationTitle } from '../src/lib/invitation/title';

const withTitle = (pageTitle: unknown) => parseDesignDocument({ ...DEFAULT_DESIGN, pageTitle });

test('el título propio se conserva recortado y se descarta si no es texto útil', () => {
  assert.equal(withTitle('  Primera Comunión Ana López  ').pageTitle, 'Primera Comunión Ana López');
  assert.equal(withTitle('   ').pageTitle, undefined);
  assert.equal(withTitle(42).pageTitle, undefined);
  assert.equal(withTitle('x'.repeat(200)).pageTitle?.length, 120);
});

test('un diseño con título propio ya no es el diseño por omisión', () => {
  assert.equal(isDefaultDesign(withTitle('Mi fiesta')), false);
  assert.equal(isDefaultDesign(withTitle('')), true);
});

test('la pestaña usa el título propio o, si no hay, tipo y nombre del festejado', () => {
  const event = { title: 'Primera Comunión', celebrantName: 'Ana María López Ruiz' };
  assert.equal(invitationTitle(withTitle('Primera Comunión Ana López Ruiz'), event), 'Primera Comunión Ana López Ruiz');
  assert.equal(invitationTitle(withTitle(undefined), event), 'Primera Comunión | Ana María López Ruiz');
});

test('el editor muestra el campo del título de la pestaña con su valor', () => {
  const html = renderToStaticMarkup(<DesignEditor value={withTitle('Mi fiesta')} onChange={() => {}} />);
  assert.match(html, /Título de la pestaña/);
  assert.match(html, /value="Mi fiesta"/);
});
