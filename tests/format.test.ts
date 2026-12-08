import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EVENT_TIME_ZONE,
  eventHour,
  formatEventDate,
  formatEventTime,
} from '../src/lib/invitation/format';

test('la hora es la de México aunque el servidor esté en UTC', () => {
  assert.equal(EVENT_TIME_ZONE, 'America/Mexico_City');
  const d = new Date('2027-01-23T18:00:00Z');
  assert.match(formatEventTime(d), /12:00/);
  assert.equal(eventHour(d), 12);
  assert.match(formatEventDate(d), /sábado.*23.*enero.*2027/);
});

test('eventHour maneja medianoche local correctamente (0-23)', () => {
  // 06:00 UTC en enero es 00:00 en Ciudad de México (UTC-6)
  const midnightMexico = new Date('2027-01-23T06:00:00Z');
  assert.equal(eventHour(midnightMexico), 0);
});
