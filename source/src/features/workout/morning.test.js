// «روتين الصبح» (fight5): ~5 min, knuckle hold off on Wed/Thu and after joint pain, log + streak.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from './morning-plan.js';

test('steps: about 5 minutes, knuckle hold only on non-grip days without joint pain', () => {
  for (let dow = 0; dow < 7; dow++) {
    const s = M.morningSteps({ dow });
    const t = M.stepsTotal(s);
    assert.ok(t >= 270 && t <= 300, `dow ${dow}: ${t}s`);
    assert.equal(s.some((x) => x.kind === 'bone'), dow !== 3 && dow !== 4, `dow ${dow} knuckle`);
    assert.equal(new Set(s.map((x) => x.id)).size, s.length);
  }
  assert.equal(M.morningSteps({ dow: 6, jointPain: true }).some((x) => x.kind === 'bone'), false);
  assert.equal(M.stepsTotal(M.morningSteps({ dow: 6 })), M.stepsTotal(M.morningSteps({ dow: 4 })) + 15, 'knuckle day = other days + 30 s hold − 15 s shorter fist drill');
});

test('log + streak + week count', () => {
  assert.deepEqual(M.cleanLog(['2026-12-20', 'x', '2026-12-19', '2026-12-20', null]), ['2026-12-19', '2026-12-20']);
  const log = ['2026-12-15', '2026-12-17', '2026-12-18', '2026-12-19'];
  assert.equal(M.morningStreak(log, '2026-12-19'), 3);
  assert.equal(M.morningStreak(log, '2026-12-20'), 3, 'today not done yet → streak up to yesterday');
  assert.equal(M.morningStreak(log, '2026-12-21'), 0);
  assert.equal(M.morningWeek(log, '2026-12-19'), 4);
  assert.deepEqual(M.withDay(log, '2026-12-20').slice(-2), ['2026-12-19', '2026-12-20']);
  assert.equal(M.cleanLog(Array.from({ length: 200 }, (_, i) => `2026-01-${String((i % 28) + 1).padStart(2, '0')}`)).length <= M.MORNING_LOG_MAX, true);
});
