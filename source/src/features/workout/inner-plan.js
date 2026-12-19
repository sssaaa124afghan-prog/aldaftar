// «المقاتل من جوه» (fight5 plan, 19/12/2026, owner request): daily mental-toughness habits + sleep, the commitment rate
// (7 / 30 days) and a title earned over time. Pure and node-safe; the screen is inner.js. Stored in settings (INNER_KEY) as
// { 'YYYY-MM-DD': { hard, vis, commit, breath, review, sleep, fear } }, never as a session, so day types / volume are untouched.
// «روتين الصبح» counts as a habit straight from its own log (morning-plan.js), no second tap.
import { addDays, weekday } from '../../core/date.js';

export const INNER_KEY = 'inner.log';
export const INNER_KEEP = 400;
export const SLEEP_MIN = 7;
/** A day counts toward the title when at least this share of its habits is done. */
export const QUALIFY = 0.8;

/** id, label, hint; train = only on lifting / boxing days; auto = filled from another log, not tapped. */
export const HABITS = Object.freeze([
  Object.freeze({ id: 'hard', label: 'مهمة صعبة متتلغيش', hint: 'آخر 30 ثانية من الدش ماية باردة، أو أي حاجة صغيرة مزعجة · اعملها وإنت مش عايز' }),
  Object.freeze({ id: 'morning', label: 'روتين الصبح', hint: 'بيتعلّم لوحده لما تخلّص الروتين', auto: true }),
  Object.freeze({ id: 'vis', label: 'تخيّل دقيقتين', hint: 'شوف نفسك في جولة صعبة وإنت تعبان، وبتكمّل بالتكنيك الصح' }),
  Object.freeze({ id: 'commit', label: 'جولة الالتزام', hint: 'آخر مجموعة أو آخر جولة متتقصّرش، حتى لو أبطأ', train: true }),
  Object.freeze({ id: 'breath', label: 'الزفرة المزدوجة × 3', hint: 'شهيقين من الأنف ورا بعض، وزفير طويل من البُق · وقت أي توتر' }),
  Object.freeze({ id: 'review', label: 'كشف حساب بالليل', hint: 'حاجة خفت منها وعملتها · حاجة هربت منها · بكرة هتواجهها إزاي' }),
  Object.freeze({ id: 'sleep', label: `نوم ${SLEEP_MIN} ساعات أو أكتر`, hint: 'أهم حاجة للتيستوستيرون والتعافي', auto: true }),
]);

/** Titles by qualifying days (earned for good: a missed day never takes a title back). */
export const TITLES = Object.freeze([
  Object.freeze({ days: 0, name: 'مبتدئ' }),
  Object.freeze({ days: 7, name: 'مُصمِّم' }),
  Object.freeze({ days: 21, name: 'صلب' }),
  Object.freeze({ days: 45, name: 'محارب' }),
  Object.freeze({ days: 90, name: 'مقاتل' }),
  Object.freeze({ days: 180, name: 'بطل' }),
  Object.freeze({ days: 365, name: 'أسطورة' }),
]);

const isDay = (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);
/** Normalised log: valid days only, known fields only, last INNER_KEEP days. */
export function cleanInner(log) {
  const out = {};
  const src = log && typeof log === 'object' && !Array.isArray(log) ? log : {};
  for (const d of Object.keys(src).filter(isDay).sort().slice(-INNER_KEEP)) {
    const e = src[d] && typeof src[d] === 'object' ? src[d] : {};
    const r = {};
    for (const h of HABITS) if (!h.auto && e[h.id] === true) r[h.id] = true;
    const sl = Math.round(+e.sleep * 2) / 2;
    if (Number.isFinite(sl) && sl > 0 && sl <= 16) r.sleep = sl;
    if (typeof e.fear === 'string' && e.fear.trim()) r.fear = e.fear.trim().slice(0, 200);
    if (Object.keys(r).length) out[d] = r;
  }
  return out;
}
/** Habits that count on a day: «جولة الالتزام» only on training days (lifting days + the boxing weekday). */
export function habitsFor(day, { trainDays = [], boxDow = null } = {}) {
  let dow; try { dow = weekday(day); } catch { return []; }
  const train = (Array.isArray(trainDays) && trainDays.includes(dow)) || dow === boxDow;
  return HABITS.filter((h) => !h.train || train);
}
/** Is a habit done that day? morningDays = Set of days from the morning log. */
export function habitDone(h, entry = {}, day, morningDays = new Set()) {
  if (h.id === 'morning') return morningDays.has(day);
  if (h.id === 'sleep') return +entry.sleep >= SLEEP_MIN;
  return entry[h.id] === true;
}
/** {done, total, pct} for one day. */
export function dayScore(log, day, opts = {}, morningDays = new Set()) {
  const hs = habitsFor(day, opts);
  const e = (log || {})[day] || {};
  const done = hs.filter((h) => habitDone(h, e, day, morningDays)).length;
  return { done, total: hs.length, pct: hs.length ? done / hs.length : 0 };
}
/**
 * Commitment rate over the n days ending today, counted from the first day he used the page (no penalty for the days
 * before it). → {pct (0–100), done, total, days}
 */
export function adherence(log, today, n, opts = {}, morningDays = new Set()) {
  const L = log || {};
  const first = [...Object.keys(L), ...morningDays].filter(isDay).sort()[0];
  let done = 0, total = 0, days = 0;
  for (let i = 0; i < n; i++) {
    const d = addDays(today, -i);
    if (!first || d < first) break;
    const s = dayScore(L, d, opts, morningDays);
    done += s.done; total += s.total; days++;
  }
  return { pct: total ? Math.round((done / total) * 100) : 0, done, total, days };
}
/** Days (up to today) where at least QUALIFY of the habits were done. */
export function qualifyingDays(log, today, opts = {}, morningDays = new Set()) {
  const days = new Set([...Object.keys(log || {}), ...morningDays].filter((d) => isDay(d) && d <= today));
  return [...days].filter((d) => dayScore(log, d, opts, morningDays).pct >= QUALIFY).length;
}
/** {title, next, have, need, progress (0–1)} for a count of qualifying days. */
export function titleFor(q) {
  const n = Math.max(0, Math.floor(+q || 0));
  let i = 0; for (let k = 0; k < TITLES.length; k++) if (n >= TITLES[k].days) i = k;
  const cur = TITLES[i], next = TITLES[i + 1] || null;
  return { title: cur.name, level: i + 1, next: next ? next.name : null, have: n, need: next ? next.days : null,
    progress: next ? (n - cur.days) / (next.days - cur.days) : 1 };
}
/** Qualifying days in a row ending today (or yesterday when today is not there yet). */
export function innerStreak(log, today, opts = {}, morningDays = new Set()) {
  const ok = (d) => dayScore(log, d, opts, morningDays).pct >= QUALIFY;
  let d = ok(today) ? today : addDays(today, -1), n = 0;
  while (n < 1000 && ok(d)) { n++; d = addDays(d, -1); }
  return n;
}
/** Sleep (logged on the morning after) under SLEEP_MIN on today and the 2 days before → true. */
export function sleepAlert(log, today) {
  const L = log || {};
  for (let i = 0; i < 3; i++) { const s = +(L[addDays(today, -i)] || {}).sleep; if (!(s > 0 && s < SLEEP_MIN)) return false; }
  return true;
}
/** Fear log entries, newest first. */
export const fearLog = (log, max = 10) => Object.keys(log || {}).filter((d) => log[d] && log[d].fear).sort().reverse().slice(0, max).map((d) => ({ day: d, text: log[d].fear }));
