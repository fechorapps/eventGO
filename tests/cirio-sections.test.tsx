import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import InvitationBlocks from '../src/components/invitation/InvitationBlocks';
import { FAREWELLS } from '../src/components/invitation/farewells';
import { DEFAULT_DESIGN, parseDesignDocument } from '../src/lib/invitation/design';
import { formatLongDate, splitDirections, splitTime } from '../src/lib/invitation/format';
import { DEFAULT_TEXTS, resolveTexts } from '../src/lib/invitation/texts';
import { makeInvitation } from './fixtures/invitation';

const text = (html: string) => html.replace(/<!-- -->/g, '').replace(/&quot;/g, '"');

test('la hora se parte en número y unidad para mostrarla en grande', () => {
  assert.deepEqual(splitTime('12:00 h'), { value: '12:00', unit: 'h' });
  assert.deepEqual(splitTime('2:00 pm'), { value: '2:00', unit: 'pm' });
  assert.deepEqual(splitTime(' 13:30 '), { value: '13:30', unit: '' });
  assert.deepEqual(splitTime('Al mediodía'), { value: 'Al mediodía', unit: '' });
});

test('las indicaciones entre paréntesis al final de la dirección se separan', () => {
  assert.deepEqual(splitDirections('Av. Ejemplo 200, Col. Norte (salida a la carretera, junto al puente)'), {
    address: 'Av. Ejemplo 200, Col. Norte',
    directions: 'salida a la carretera, junto al puente',
  });
  assert.deepEqual(splitDirections('Av. Ejemplo 200, Col. Norte'), {
    address: 'Av. Ejemplo 200, Col. Norte',
    directions: null,
  });
});

test('la fecha larga va con el día de la semana en mayúscula y en hora de México', () => {
  assert.equal(formatLongDate(new Date('2027-01-23T18:00:00.000Z')), 'Sábado 23 de enero de 2027');
  assert.equal(formatLongDate(new Date('2027-01-24T03:00:00.000Z')), 'Sábado 23 de enero de 2027');
});

test('los textos del diseño se conservan recortados y los vacíos toman el valor por omisión', () => {
  const design = parseDesignDocument({
    ...DEFAULT_DESIGN,
    texts: { familyIntro: '  Gracias por todo.  ', giftsQuote: '   ', farewell: 7, otro: 'x' },
  });
  assert.deepEqual(design.texts, { familyIntro: 'Gracias por todo.' });
  const texts = resolveTexts(design);
  assert.equal(texts.familyIntro, 'Gracias por todo.');
  assert.equal(texts.giftsQuote, DEFAULT_TEXTS.giftsQuote);
  assert.equal(texts.farewell, DEFAULT_TEXTS.farewell);
});

const cirio = (texts = {}, overrides = {}) => {
  const data = { ...makeInvitation(overrides), texts: resolveTexts(parseDesignDocument({ ...DEFAULT_DESIGN, texts })) };
  return text(
    renderToStaticMarkup(
      <InvitationBlocks
        data={data}
        blocks={['hero', 'family', 'locations', 'gifts', 'rsvp']}
        template="cirio-de-dia"
      />,
    ),
  );
};

test('cirio-de-dia: familia con bendición, agradecimiento y papás y padrinos con su rol', () => {
  const html = cirio({ familyIntro: 'Gracias por acompañarme.' });
  assert.match(html, /Con la bendición/);
  assert.match(html, /Gracias por acompañarme\./);
  assert.match(html, /Mis papás/);
  assert.match(html, /Laura Prueba<\/p><p[^>]*>Mamá/);
  assert.match(html, /Elena Prueba<\/p><p[^>]*>Madrina/);
  assert.doesNotMatch(html, /Padres y Padrinos/);
});

test('cirio-de-dia: misa y recepción son secciones aparte con la hora en grande', () => {
  const html = cirio({}, { churchTime: '12:00 h', hallTime: '2:00 pm', hallAddress: 'Av. Ejemplo 200 (junto al puente)' });
  assert.match(html, /id="ceremony"[\s\S]*Ceremonia religiosa[\s\S]*12:00<span[^>]*>h<\/span>/);
  assert.match(html, /id="reception"[\s\S]*Recepción[\s\S]*2:00<span[^>]*>pm<\/span>/);
  assert.match(html, /Sábado 23 de enero de 2027/);
  assert.match(html, /Cómo llegar:<\/b> junto al puente/);
  assert.match(html, /Abrir la misa en Google Maps/);
  assert.match(html, /Abrir la recepción en Google Maps/);
  assert.doesNotMatch(html, /Detalles del Evento/);
});

test('cirio-de-dia: misa y recepción en el mismo lugar quedan en una sola sección', () => {
  const html = cirio({}, { locationsAreSame: true });
  assert.match(html, /Ceremonia y recepción/);
  assert.doesNotMatch(html, /id="reception"/);
});

test('cirio-de-dia: mesa de regalos con la frase del evento y la tienda en tono del diseño', () => {
  const html = cirio({ giftsQuote: 'Ven con ganas de celebrar.' });
  assert.match(html, /Mesa de regalos/);
  assert.match(html, /Ven con ganas de celebrar\./);
  assert.match(html, /Número de evento[\s\S]*123456/);
  assert.match(html, /Ver la mesa en Liverpool/);
  assert.match(html, /Copiar el número/);
  assert.match(html, /En tienda, menciona el número de evento en caja\./);
  assert.match(html, /012 180 001 234 567 890/);
  assert.doesNotMatch(html, /#e01e5a/i);
});

test('cirio-de-dia: confirmación con el encabezado de la propuesta', () => {
  const html = cirio();
  assert.match(html, /id="rsvp"[\s\S]*¿Nos acompañas\?[\s\S]*Tu presencia es el mejor regalo\./);
});

test('las otras plantillas conservan sus secciones de siempre', () => {
  const html = text(
    renderToStaticMarkup(
      <InvitationBlocks data={makeInvitation()} blocks={['family', 'locations']} template="estampita-florida" />,
    ),
  );
  assert.match(html, /Padres y Padrinos/);
  assert.match(html, /Detalles del Evento/);
});

test('cirio-de-dia: la despedida usa el texto del evento, el nombre y la fecha', () => {
  const Farewell = FAREWELLS['cirio-de-dia'];
  assert.ok(Farewell);
  const data = { ...makeInvitation(), texts: resolveTexts(parseDesignDocument({ ...DEFAULT_DESIGN, texts: { farewell: '¡Nos vemos pronto!' } })) };
  const html = text(renderToStaticMarkup(<Farewell data={data} />));
  assert.match(html, /¡Nos vemos pronto!/);
  assert.match(html, /Ana Prueba/);
  assert.match(html, /23 de enero de 2027/);
  assert.equal(FAREWELLS['estampita-florida'], undefined);
});

test('el editor muestra los textos solo en plantillas que los usan', async () => {
  const { default: DesignEditor } = await import('../src/components/admin/DesignEditor');
  const conTextos = renderToStaticMarkup(
    <DesignEditor value={{ ...DEFAULT_DESIGN, template: 'cirio-de-dia', texts: { farewell: 'Adiós' } }} onChange={() => {}} />,
  );
  assert.match(conTextos, /Frase de la mesa de regalos/);
  assert.match(conTextos, />Adiós<\/textarea>/);
  const clasico = renderToStaticMarkup(<DesignEditor value={DEFAULT_DESIGN} onChange={() => {}} />);
  assert.doesNotMatch(clasico, /Frase de la mesa de regalos/);
});
