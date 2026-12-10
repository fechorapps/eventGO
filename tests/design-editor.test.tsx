import test from 'node:test';
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import DesignEditor from '../src/components/admin/DesignEditor';
import { DEFAULT_DESIGN, toggleBlock } from '../src/lib/invitation/design';

test('DesignEditor muestra todas las etiquetas, portada sin controles y aria-labels de orden', () => {
  const html = renderToStaticMarkup(<DesignEditor value={DEFAULT_DESIGN} onChange={() => {}} />);
  for (const label of [
    'Portada',
    'Fotos',
    'Ubicaciones',
    'Itinerario',
    'Código de vestimenta',
    'Familia',
    'Mesa de regalos',
    'Confirmación',
  ]) {
    assert.ok(html.includes(label), `falta ${label}`);
  }
  assert.ok(html.includes('Siempre visible'));
  assert.ok(!html.includes('Subir Portada'));
  assert.ok(!html.includes('Bajar Portada'));
  assert.ok(html.includes('aria-label="Subir Mesa de regalos"'));
  assert.ok(html.includes('aria-label="Bajar Confirmación"'));
  assert.ok(!html.includes('Tus invitados no podrán confirmar asistencia'));
});

test('DesignEditor advierte cuando Confirmación está apagada', () => {
  const doc = toggleBlock(DEFAULT_DESIGN, 'rsvp');
  const html = renderToStaticMarkup(<DesignEditor value={doc} onChange={() => {}} />);
  assert.ok(html.includes('Tus invitados no podrán confirmar asistencia, aunque ya tengan su enlace.'));
});

test('DesignEditor deja elegir cómo confirman las familias', () => {
  const html = renderToStaticMarkup(<DesignEditor value={DEFAULT_DESIGN} onChange={() => {}} />);
  assert.ok(html.includes('Cómo confirman las familias'));
  const checkedValue = (markup: string) =>
    (markup.match(/<input[^>]*type="radio"[^>]*>/g) ?? []).find((tag) => tag.includes('checked'))?.match(/value="(\w+)"/)?.[1];
  assert.equal(checkedValue(html), 'names');
  const count = renderToStaticMarkup(<DesignEditor value={{ ...DEFAULT_DESIGN, rsvpMode: 'count' }} onChange={() => {}} />);
  assert.equal(checkedValue(count), 'count');
});
