import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { newGame, checkIn, answer, useHint, score, claimChest, restoreGame, rewards } from '../src/game.js';

const stations = Array.from({ length: 36 }, () => ({ options: [{}, {}, {}], correctIndex: 1 }));
const solve = (state, index) => answer(checkIn(state, index), index, 1, stations);

test('all stations may be visited in any order; check-in is required before an answer', () => {
  const initial = newGame();
  assert.deepEqual(answer(initial, 35, 1, stations), initial);
  const next = solve(initial, 35);
  assert.deepEqual(next.solved, [35]);
  assert.deepEqual(initial.solved, []);
  assert.equal(score(next), 100);
});

test('incorrect answers cost ten, hint costs twenty only once, score floor is fifty', () => {
  let state = checkIn(newGame(), 0);
  for (let i = 0; i < 3; i++) state = answer(state, 0, 0, stations);
  assert.equal(score(state), 0);
  assert.deepEqual(useHint(state, 0), state);
  state = answer(state, 0, 1, stations);
  assert.equal(score(state), 70);
  state = useHint(state, 0);
  assert.equal(score(state), 50);
  assert.deepEqual(useHint(state, 0), state);
  assert.deepEqual(answer(state, 0, 0, stations), state);
});

test('invalid indices and answer choices never change progress', () => {
  const state = checkIn(newGame(), 0);
  for (const index of [-1, 36, 0.5, '0', NaN]) assert.deepEqual(checkIn(state, index), state);
  for (const option of [-1, 3, '1', NaN]) assert.deepEqual(answer(state, 0, option, stations), state);
});

test('final chest requires all 36 and is idempotent; milestones unlock naturally', () => {
  let state = newGame();
  assert.deepEqual(claimChest(state), state);
  for (let i = 0; i < 36; i++) state = solve(state, i);
  assert.equal(score(state), 3600);
  assert.deepEqual(rewards(state), ['stations_6', 'stations_18', 'stations_36', 'perfect_5', 'score_2000']);
  state = claimChest(state);
  assert.deepEqual(state.claimed, ['final']);
  assert.deepEqual(claimChest(state), state);
});

test('save round-trip preserves progress and cannot restore impossible states', () => {
  const state = useHint(solve(newGame(), 5), 5);
  assert.deepEqual(restoreGame(JSON.stringify(state)), state);
  for (const raw of ['bad', 'null', '[]', '{"version":2}', '{}']) assert.deepEqual(restoreGame(raw), newGame());
  const dirty = { ...newGame(), checked: [1, 1, -1, '2', 36], solved: [1, 2], hints: [1, 3], attempts: { 1: -2, 2: Infinity, 3: 2.5 }, claimed: ['final'], time: -1 };
  const clean = restoreGame(dirty);
  assert.deepEqual(clean.checked, [1]);
  assert.deepEqual(clean.solved, [1]);
  assert.deepEqual(clean.hints, [1]);
  assert.deepEqual(clean.attempts, {});
  assert.deepEqual(clean.claimed, []);
  assert.equal(clean.time, 0);
});

test('many incorrect answers keep earned station points at the floor', () => {
  let state = checkIn(newGame(), 3);
  for (let i = 0; i < 20; i++) state = answer(state, 3, 0, stations);
  state = solve(state, 3);
  assert.equal(score(state), 50);
  assert.equal(score(useHint(state, 3)), 50);
});

test('dataset contains 36 bilingual playable stations and no operational tokens', () => {
  const data = JSON.parse(readFileSync(new URL('../src/stations.json', import.meta.url), 'utf8'));
  assert.equal(data.length, 36);
  assert.equal(new Set(data.map((station) => station.slug)).size, 36);
  for (const station of data) {
    for (const key of ['nameVi', 'nameEn', 'storyVi', 'storyEn', 'questionVi', 'questionEn', 'hintVi', 'hintEn']) {
      assert.equal(typeof station[key], 'string');
      assert.ok(station[key].trim().length > 0);
    }
    assert.equal(station.options.length, 3);
    assert.ok(Number.isInteger(station.correctIndex) && station.correctIndex >= 0 && station.correctIndex < station.options.length);
    assert.ok(station.options.every((option) => option.vi && option.en));
    assert.ok(!('qrToken' in station));
    const allVi = [station.nameVi, station.storyVi, station.questionVi, station.hintVi, ...station.options.map((o) => o.vi)].join(' ');
    for (const bad of ['centuries-old', 'lò village', 'Mùa Thuật', 'Đúc chuộc', 'trom tống', 'gáy gà gà ran', 'Than than củi', 'gối đắp chăn']) {
      assert.ok(!allVi.includes(bad), `${station.slug} contains corrupted substring: ${bad}`);
    }
  }
});
