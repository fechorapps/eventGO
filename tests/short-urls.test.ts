import assert from 'node:assert/strict';
import { test } from 'node:test';
import nextConfig from '../next.config';

async function fallbackRules() {
  const rewrites = await nextConfig.rewrites!();
  assert.ok(!Array.isArray(rewrites), 'las reglas deben ir en la fase fallback');
  return rewrites.fallback ?? [];
}

// Next convierte `:slug([a-z0-9-]+)` en una expresión regular; la probamos igual.
function matches(source: string, path: string) {
  const pattern = source.replace(/:slug\((.+)\)/, '($1)');
  return new RegExp(`^${pattern}$`).test(path);
}

test('/mi-evento se reescribe a la invitación /e/mi-evento', async () => {
  const [rule] = await fallbackRules();
  assert.equal(rule.destination, '/e/:slug');
  assert.ok(matches(rule.source, '/mi-evento'));
  assert.ok(matches(rule.source, '/primera-comunion-ana'));
});

test('no captura archivos ni rutas con más segmentos', async () => {
  const [rule] = await fallbackRules();
  for (const path of ['/robots.txt', '/favicon.ico', '/admin/eventos', '/e/mi-evento', '/']) {
    assert.ok(!matches(rule.source, path), path);
  }
});
