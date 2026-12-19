// «روتين الصبح» (fight5 plan, 19/12/2026, owner request): 5 minutes, no equipment, for wrists, grip, forearms, neck and
// punch form. Pure and node-safe: the timed steps for a weekday, the done-days log (settings key MORNING_KEY) and the streak.
// Tested in morning.test.js; the screen is morning.js (same runner + bell as Boxing Day).
import { addDays, diffDays } from '../../core/date.js';

export const MORNING_KEY = 'morning.log';
export const MORNING_LOG_MAX = 120;
/** Weekdays (Date#getDay) with the grip & bone work: Wed Lower B grip tri-set, Thu boxing grip block → no knuckle hold. */
export const MORNING_HAND_DAYS = Object.freeze([3, 4]);

const S = (id, kind, dur, label, sub, video) => ({ id, kind, dur, label, sub, video });
/**
 * morningSteps({dow, jointPain}) → timed steps (seconds). Knuckle hold is dropped on Wed / Thu and after a «فيه وجع»
 * joint answer on the last boxing session (boxing-plan.js jointPainOf); the hand-open drill takes its time instead.
 */
export function morningSteps({ dow = 0, jointPain = false } = {}) {
  const knuckle = !jointPain && !MORNING_HAND_DAYS.includes(+dow);
  const out = [
    S('wrist', 'warm', 30, 'لف الرسغ', 'دواير في الاتجاهين · وبعدين تني لقدّام ولورا بالراحة', 'grip.wrist'),
    S('shadow', 'shadow', 90, 'شادو خفيف', 'جاب · كروس · 1-2 · الشكل والسرعة مش القوة · الإيد ترجع للجارد', 'box.shadow'),
    S('towel1', 'grip', 20, 'عصر فوطة · اتجاه 1', 'فوطة ناشفة · اعصر بكل قوتك', 'grip.towel'),
    S('towel2', 'grip', 20, 'عصر فوطة · اتجاه 2', 'اقلب الاتجاه · نفس القوة', 'grip.towel'),
    S('fist', 'grip', knuckle ? 30 : 45, 'قفل وفتح الإيد بسرعة', 'افرد صوابعك على الآخر واقفل قبضة كاملة', 'grip.fist'),
    S('ext', 'grip', 30, 'فتح الصوابع ضد أستك', 'مفيش أستك؟ الإيد التانية تضغط على ضهر الصوابع', 'exFE'),
  ];
  if (knuckle) out.push(S('knuckle', 'bone', 30, 'ثبات على المفاصل', 'على سجادة · أول مفصلين · الرسغ مستقيم · بمجهود خفيف', 'grip.knuckle'));
  out.push(S('neck', 'neck', 40, 'رقبة ثابتة', 'إيدك على جبهتك 10 ث · ضهر راسك 10 ث · كل جنب 10 ث · الرقبة متتحركش', 'grip.neck'));
  return out;
}
export const stepsTotal = (steps) => (steps || []).reduce((a, s) => a + (+s.dur || 0), 0);

/** Normalised done-days log: unique YYYY-MM-DD strings, sorted, last MORNING_LOG_MAX. */
export function cleanLog(log) {
  const ok = (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);
  return [...new Set((Array.isArray(log) ? log : []).filter(ok))].sort().slice(-MORNING_LOG_MAX);
}
export const withDay = (log, day) => cleanLog([...cleanLog(log), day]);
/** Consecutive days ending today (or yesterday when today is not done yet). */
export function morningStreak(log, today) {
  const set = new Set(cleanLog(log));
  let d = set.has(today) ? today : addDays(today, -1);
  let n = 0;
  while (set.has(d)) { n++; d = addDays(d, -1); }
  return n;
}
/** Done days in the 7 days ending today. */
export function morningWeek(log, today) {
  return cleanLog(log).filter((d) => { const k = diffDays(d, today); return k >= 0 && k < 7; }).length;
}
