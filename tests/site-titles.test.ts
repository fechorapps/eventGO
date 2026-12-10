import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ADMIN_TITLE, SITE_TITLE } from '../src/lib/site';

test('los títulos generales no mencionan un evento en particular', () => {
  for (const title of [SITE_TITLE, ADMIN_TITLE]) {
    assert.doesNotMatch(title, /bautizo|gael|negrete/i);
    assert.match(title, /eventGO/);
  }
  assert.match(ADMIN_TITLE, /^Administración/);
});
