import test from 'node:test';
import assert from 'node:assert/strict';
import { GameClock } from '../src/game/core/GameClock.js';

test('đồng hồ bắt đầu đúng 23:00 ngày 24/01/2027', () => {
  let value;
  new GameClock((next) => { value = next; });

  assert.equal(value.time, '23:00:00');
  assert.match(value.date, /24\/01\/2027/);
});

test('60 giây thực tương đương 150 giây trong game', () => {
  let value;
  const clock = new GameClock((next) => { value = next; });
  clock.update(60);

  assert.equal(value.time, '23:02:30');
});

test('đồng hồ chuyển sang ngày 25/01/2027 đúng thời điểm', () => {
  let value;
  const clock = new GameClock((next) => { value = next; });
  clock.update(60 * 60);

  assert.equal(value.time, '01:30:00');
  assert.match(value.date, /25\/01\/2027/);
});
