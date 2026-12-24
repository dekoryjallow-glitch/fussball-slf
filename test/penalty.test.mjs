// Elfmeter: node --test test/penalty.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { judgeShot, pickDive, pickShot, shootout } from '../src/penalty.js';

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

test('Elfmeter: fünf Schüsse, früher Schluss, dann Stechen', () => {
  const T = true, F = false;
  assert.equal(shootout([], []).next, 'shoot');
  assert.equal(shootout([T], []).next, 'keep');
  assert.equal(shootout([T, T, T], [F, F]).over, false);
  assert.deepEqual([shootout([T, T, T], [F, F, F]).over, shootout([T, T, T], [F, F, F]).won], [true, true]);
  const tie = shootout([T, T, F, F, T], [T, F, T, F, T]);
  assert.deepEqual([tie.over, tie.sudden, tie.next], [false, true, 'shoot']);
  assert.equal(shootout([T, T, F, F, T, T], [T, F, T, F, T]).over, false);
  const lost = shootout([T, T, F, F, T, F], [T, F, T, F, T, T]);
  assert.deepEqual([lost.over, lost.won], [true, false]);
});

test('Elfmeter: der Gegner zielt aufs Tor', () => {
  for (let i = 0; i < 200; i++) {
    const a = pickShot(Math.random);
    assert.ok(Math.abs(a.x) <= 0.9 && a.y >= 0.1 && a.y <= 0.8);
  }
});
