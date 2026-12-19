// «المقاتل من جوه» (fight5): habits per day, commitment rate, titles, streak, sleep alert, clean log.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as I from './inner-plan.js';

const opts = { trainDays: [1, 2, 3, 6], boxDow: 4 }; // fight5: Sat Mon Tue Wed + Thu boxing
const all = (sleep = 8) => ({ hard: true, vis: true, commit: true, breath: true, review: true, sleep });

test('habits: commit round only on training days; morning + sleep are automatic', () => {
  assert.equal(I.habitsFor('2026-12-19', opts).length, 7, 'Saturday (lifting)');
  assert.equal(I.habitsFor('2026-12-24', opts).length, 7, 'Thursday (boxing)');
  assert.equal(I.habitsFor('2026-12-20', opts).length, 6, 'Sunday off: no commit round');
  const m = new Set(['2026-12-19']);
  assert.deepEqual(I.dayScore({ '2026-12-19': all() }, '2026-12-19', opts, m), { done: 7, total: 7, pct: 1 });
  assert.equal(I.dayScore({ '2026-12-19': all(6) }, '2026-12-19', opts, new Set()).done, 5, 'no morning, short sleep');
});

test('adherence counts only from the first used day; qualifying days, titles, streak', () => {
  const m = new Set();
  const log = { '2026-12-17': all(), '2026-12-18': { hard: true }, '2026-12-19': all() };
  for (const d of Object.keys(log)) m.add(d);
  const a = I.adherence(log, '2026-12-19', 7, opts, m);
  assert.equal(a.days, 3);
  assert.ok(a.pct > 50 && a.pct < 100, String(a.pct));
  assert.equal(I.qualifyingDays(log, '2026-12-19', opts, m), 2);
  assert.equal(I.innerStreak(log, '2026-12-19', opts, m), 1);
  assert.deepEqual(I.titleFor(0), { title: 'مبتدئ', level: 1, next: 'مُصمِّم', have: 0, need: 7, progress: 0 });
  assert.equal(I.titleFor(7).title, 'مُصمِّم');
  assert.equal(I.titleFor(44).title, 'صلب');
  assert.equal(I.titleFor(90).title, 'مقاتل');
  assert.equal(I.titleFor(400).next, null);
  assert.equal(I.titleFor(400).progress, 1);
  assert.equal(I.adherence({}, '2026-12-19', 7, opts).pct, 0);
});

test('sleep alert after 3 short nights; clean log drops junk and auto fields', () => {
  const s = (h) => ({ sleep: h });
  assert.equal(I.sleepAlert({ '2026-12-17': s(6), '2026-12-18': s(5.5), '2026-12-19': s(6.5) }, '2026-12-19'), true);
  assert.equal(I.sleepAlert({ '2026-12-17': s(6), '2026-12-18': s(8), '2026-12-19': s(6.5) }, '2026-12-19'), false);
  assert.equal(I.sleepAlert({ '2026-12-18': s(5), '2026-12-19': s(5) }, '2026-12-19'), false, 'a night not logged is not short');
  const c = I.cleanInner({ x: {}, '2026-12-19': { hard: true, morning: true, sleep: '7.3', fear: '  كلمت المدير  ', junk: 1 }, '2026-12-18': { hard: 'yes' } });
  assert.deepEqual(c, { '2026-12-19': { hard: true, sleep: 7.5, fear: 'كلمت المدير' } });
  assert.deepEqual(I.fearLog(c), [{ day: '2026-12-19', text: 'كلمت المدير' }]);
});
