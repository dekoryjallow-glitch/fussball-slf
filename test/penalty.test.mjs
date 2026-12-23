// Elfmeter: node --test test/penalty.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { judgeShot, pickDive } from '../src/penalty.js';

const mid = () => 0.5; // keine Streuung

test('Elfmeter: Tor, gehalten, Aluminium, daneben', () => {
  const dive = { x: -0.65, y: 0.25 };
  assert.equal(judgeShot({ x: 0.6, y: 0.3 }, dive, mid).result, 'goal');
  assert.equal(judgeShot({ x: -0.6, y: 0.3 }, dive, mid).result, 'save');
  assert.equal(judgeShot({ x: 1.0, y: 0.3 }, dive, mid).result, 'post');
  assert.equal(judgeShot({ x: 0, y: 1.3 }, dive, mid).result, 'wide');
});

test('Elfmeter: der Torwart bleibt im Tor', () => {
  for (let i = 0; i < 200; i++) {
    const d = pickDive([{ x: 1.4, y: 1.5 }], Math.random);
    assert.ok(Math.abs(d.x) <= 1.2 && d.y <= 0.75);
  }
});
