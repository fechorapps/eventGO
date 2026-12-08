import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import InvitationBlocks from '../src/components/invitation/InvitationBlocks';
import DesignEditor from '../src/components/admin/DesignEditor';
import { HEROES } from '../src/components/invitation/heroes';
import { DEFAULT_DESIGN, type TemplateId } from '../src/lib/invitation/design';
import { TEMPLATES, templateStyle } from '../src/lib/invitation/templates';
import { makeInvitation } from './fixtures/invitation';

function contrast(a: string, b: string) {
  const lum = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const BUILT: TemplateId[] = ['cirio-de-dia', 'estampita-florida', 'arco-dorado', 'aro-eucalipto'];

test('acento y texto secundario contrastan al menos 4.5:1 con el fondo', () => {
  for (const t of Object.values(TEMPLATES)) {
    if (!t.palette) continue;
    for (const color of [t.palette.accent, t.palette.muted, t.palette.ink])
      assert.ok(contrast(color, t.palette.paper) >= 4.5, `${t.name} ${color}`);
  }
});

test('la paleta del template pisa también los alias sin prefijo', () => {
  assert.equal(templateStyle('clasico'), null);
  const style = templateStyle('cirio-de-dia') as Record<string, string>;
  assert.equal(style['--gold-dark'], '#6E5120');
  assert.equal(style['--color-gold-dark'], '#6E5120');
  assert.equal(style['--text-dark'], '#2F2A22');
});

for (const id of BUILT) {
  const Hero = HEROES[id];

  test(`${id}: portada con la foto principal`, () => {
    const data = makeInvitation({ heroBackgroundUrl: '/uploads/principal.jpg' });
    const html = renderToStaticMarkup(<Hero data={data} />);
    assert.ok(html.includes('src="/uploads/principal.jpg"'));
    assert.ok(html.includes('Ana Prueba'));
  });

  test(`${id}: sin portada usa la primera foto; sin fotos no deja imagen rota`, () => {
    const conFoto = renderToStaticMarkup(<Hero data={makeInvitation({ heroBackgroundUrl: null })} />);
    assert.ok(conFoto.includes('src="/uploads/ana-01.jpg"'));
    const sinFoto = renderToStaticMarkup(<Hero data={makeInvitation({ heroBackgroundUrl: null, photos: [] })} />);
    assert.ok(!sinFoto.includes('src=""') && !sinFoto.includes('tpl-portrait'));
    assert.ok(sinFoto.includes('Ana Prueba'));
  });

  test(`${id}: el render de bloques usa su portada y los demás bloques de siempre`, () => {
    const html = renderToStaticMarkup(
      <InvitationBlocks data={makeInvitation()} blocks={['hero', 'rsvp']} template={id} />,
    );
    assert.ok(html.includes(`tpl-hero-${id}`));
    assert.ok(html.includes('id="rsvp"'));
  });
}

test('el editor ofrece los templates disponibles y avisa que mandan sus colores', () => {
  const clasico = renderToStaticMarkup(<DesignEditor value={DEFAULT_DESIGN} onChange={() => {}} />);
  assert.ok(clasico.includes('Cirio de día') && !clasico.includes('usa sus propios colores'));
  const otro = renderToStaticMarkup(
    <DesignEditor value={{ ...DEFAULT_DESIGN, template: 'cirio-de-dia' }} onChange={() => {}} />,
  );
  assert.ok(otro.includes('usa sus propios colores'));
});

test('aro-eucalipto: la fecha se parte en día de la semana, día y mes en hora de México', () => {
  // 03:00 UTC del 24 sigue siendo sábado 23 en México.
  const data = makeInvitation({ date: new Date('2027-01-24T03:00:00.000Z'), churchTime: '12:00' });
  const Hero = HEROES['aro-eucalipto'];
  const html = renderToStaticMarkup(<Hero data={data} />);
  assert.match(html, />sábado</);
  assert.match(html, />23</);
  assert.match(html, />enero 2027</);
  assert.match(html, />12:00</);
});

for (const id of ['cirio-de-dia', 'estampita-florida'] as const) {
  test(`${id}: sin foto no reserva la columna del retrato`, () => {
    const Hero = HEROES[id];
    const html = renderToStaticMarkup(<Hero data={makeInvitation({ heroBackgroundUrl: null, photos: [] })} />);
    assert.ok(!html.includes('tpl-art'));
  });
}
