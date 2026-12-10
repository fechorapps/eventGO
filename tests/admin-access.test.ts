import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  hashEventPassword,
  passwordTag,
  readSession,
  signSession,
  verifyEventPassword,
} from '../src/lib/admin/session';
import { can, scopeEventUpdate, type AdminAction } from '../src/lib/admin/policy';

const SECRET = 'secreto-de-prueba';
const NOW = 1_800_000_000_000;

test('una sesión firmada se lee de vuelta igual', () => {
  const token = signSession({ role: 'event', eventId: 7, tag: 't', exp: NOW + 1000 }, SECRET);
  assert.deepEqual(readSession(token, SECRET, NOW), { role: 'event', eventId: 7, tag: 't', exp: NOW + 1000 });
});

test('una sesión alterada, con otro secreto o vencida no vale', () => {
  const token = signSession({ role: 'event', eventId: 2, tag: 'abc', exp: NOW + 1000 }, SECRET);
  const [v, payload, sig] = token.split('.');
  const forged = Buffer.from(JSON.stringify({ role: 'owner', tag: 'x', exp: NOW + 1000 })).toString('base64url');
  assert.equal(readSession(`${v}.${forged}.${sig}`, SECRET, NOW), null);
  assert.equal(readSession(`${v}.${payload}.${sig}x`, SECRET, NOW), null);
  assert.equal(readSession(token, 'otro-secreto', NOW), null);
  assert.equal(readSession(token, SECRET, NOW + 1001), null);
  assert.equal(readSession('basura', SECRET, NOW), null);
  assert.equal(readSession(undefined, SECRET, NOW), null);
});

test('el token viejo de un solo hash ya no abre sesión', () => {
  assert.equal(readSession('a'.repeat(64), SECRET, NOW), null);
});

test('la contraseña del evento se guarda cifrada y se verifica', async () => {
  const stored = await hashEventPassword('clave-de-prueba-2027');
  assert.ok(!stored.includes('clave-de-prueba-2027'));
  assert.equal(await verifyEventPassword('clave-de-prueba-2027', stored), true);
  assert.equal(await verifyEventPassword('otra-cosa-distinta', stored), false);
  assert.equal(await verifyEventPassword('x', 'formato-raro'), false);
  assert.notEqual(stored, await hashEventPassword('clave-de-prueba-2027'));
});

test('cambiar la contraseña cambia la huella que llevan las sesiones', async () => {
  const a = await hashEventPassword('primera-clave-123');
  const b = await hashEventPassword('segunda-clave-456');
  assert.notEqual(passwordTag(a), passwordTag(b));
  assert.equal(passwordTag(a), passwordTag(a));
});

const owner = { role: 'owner' as const, tag: 'o', exp: NOW };
const family = { role: 'event' as const, eventId: 2, tag: 't', exp: NOW };

test('el dueño puede todo', () => {
  const actions: AdminAction[] = ['events:list', 'events:create', 'events:delete', 'event:read', 'event:update', 'event:design', 'rsvps:manage', 'seating:manage', 'upload', 'geocode', 'access:manage'];
  for (const a of actions) assert.equal(can(owner, a, 9), true, a);
});

test('la familia solo administra los invitados de su propio evento', () => {
  for (const a of ['event:read', 'rsvps:manage'] as AdminAction[]) {
    assert.equal(can(family, a, 2), true, `${a} en su evento`);
    assert.equal(can(family, a, 3), false, `${a} en otro evento`);
    assert.equal(can(family, a, null), false, `${a} sin evento`);
  }
  for (const a of ['events:list', 'events:create', 'events:delete', 'event:update', 'event:design', 'seating:manage', 'access:manage'] as AdminAction[]) {
    assert.equal(can(family, a, 2), false, a);
  }
  // Subir fotos y buscar en el mapa solo los usa el editor de la invitación.
  assert.equal(can(family, 'upload'), false);
  assert.equal(can(family, 'geocode'), false);
  assert.equal(can(null, 'event:read', 2), false);
  assert.equal(can(null, 'upload'), false);
});

test('al guardar, la familia no puede cambiar slug, tema ni diseño', () => {
  const body = { id: 2, slug: 'otro', theme: 'x', design: { template: 'y' }, title: 'Nuevo título' };
  assert.deepEqual(scopeEventUpdate(family, body, { slug: 'mi-evento' }), { id: 2, slug: 'mi-evento', title: 'Nuevo título' });
  assert.deepEqual(scopeEventUpdate(owner, body, { slug: 'mi-evento' }), body);
});

test('el límite de intentos bloquea tras demasiados fallos y se libera con el tiempo', async () => {
  const { createAttemptLimiter } = await import('../src/lib/admin/rate-limit');
  const limiter = createAttemptLimiter({ max: 3, windowMs: 1000 });
  for (let i = 0; i < 3; i++) {
    assert.equal(limiter.blocked('ip-a', NOW), false);
    limiter.fail('ip-a', NOW);
  }
  assert.equal(limiter.blocked('ip-a', NOW), true);
  assert.equal(limiter.blocked('ip-b', NOW), false);
  assert.equal(limiter.blocked('ip-a', NOW + 1001), false);
  limiter.fail('ip-c', NOW);
  limiter.reset('ip-c');
  assert.equal(limiter.blocked('ip-c', NOW), false);
});

test('la sesión del dueño lleva la huella de su contraseña', () => {
  const token = signSession({ role: 'owner', tag: 'huella', exp: NOW + 1000 }, SECRET);
  assert.deepEqual(readSession(token, SECRET, NOW), { role: 'owner', tag: 'huella', exp: NOW + 1000 });
  const sinHuella = signSession({ role: 'owner', exp: NOW + 1000 } as never, SECRET);
  assert.equal(readSession(sinHuella, SECRET, NOW), null);
});

test('en producción no se aceptan secretos de relleno', async () => {
  const { assertRealSecret } = await import('../src/lib/admin/session');
  assert.throws(() => assertRealSecret('JWT_SECRET', undefined, true));
  assert.throws(() => assertRealSecret('JWT_SECRET', 'change_me_to_a_strong_secret', true));
  assert.throws(() => assertRealSecret('JWT_SECRET', 'supersecretjwtkeyforbautizo2026', true));
  assert.equal(assertRealSecret('JWT_SECRET', 'x'.repeat(40), true), 'x'.repeat(40));
  assert.equal(assertRealSecret('JWT_SECRET', undefined, false, 'local'), 'local');
});
