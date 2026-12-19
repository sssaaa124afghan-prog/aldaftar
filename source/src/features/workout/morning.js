// #/workout/morning — «روتين الصبح»: 5 minutes for wrists, grip, forearms, neck and punch form (fight5 plan, 19/12/2026).
// Same timestamp runner + bell + haptics as Boxing Day (a locked screen catches up on return). Done days are kept in
// settings (morning-plan.js MORNING_KEY), never as a session, so lifting / cardio / nutrition day types are untouched.
import './boxing.css';
import { h, N, ico, band } from './view.js';
import { fill } from '../../ui/dom.js';
import { buzz, unlock, keepAwake } from '../../core/alerts.js';
import { runner, ringSvg } from './heart.js';
import { bell } from './boxing.js';
import { videoLink } from './exercise-videos.js';
import { jointPainOf } from './boxing-plan.js';
import { addDays, weekday } from '../../core/date.js';
import { morningSteps, stepsTotal, MORNING_KEY, cleanLog, withDay, morningStreak, morningWeek } from './morning-plan.js';

const fmtClock = (sec) => { const t = Math.max(0, Math.floor(sec || 0)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
const KIND_COLOR = { warm: 'var(--cal)', shadow: 'var(--carb)', grip: 'var(--pro)', bone: 'var(--orange)', neck: 'var(--violet)' };
const KIND_TAG = { warm: 'تسخين', shadow: 'شادو', grip: 'قبضة', bone: 'مفاصل', neck: 'رقبة' };

/** Small card for the workout overview: today's state + streak. */
export function morningCard(ctx) {
  const today = ctx.today();
  const log = cleanLog(ctx.settings.get(MORNING_KEY));
  const doneToday = log.includes(today);
  const streak = morningStreak(log, today);
  return h('a', { class: 'wk-recov glass', href: '#/workout/morning', dataset: { fk: 'morning' } },
    h('span', { class: 'ic' }, ico(doneToday ? 'check' : 'bolt')),
    h('span', { class: 'grow' }, h('b', {}, 'روتين الصبح'),
      h('small', {}, doneToday ? 'اتعمل النهارده' : '5 دقايق · رسغ وقبضة ورقبة وشادو', streak ? [' · ', N(String(streak)), ' يوم ورا بعض'] : '')),
    ico('chevron'));
}

export async function renderMorning(el, ctx, params = {}) {
  const today = ctx.today();
  const sessions = await ctx.db.getAll('sessions').catch(() => []);
  const jointPain = jointPainOf(sessions, addDays(today, 1));
  const steps = morningSteps({ dow: weekday(today), jointPain });
  const total = stepsTotal(steps);
  const speed = Math.min(60, Math.max(1, Math.round(+params.speed || 1)));
  const base = Date.now();
  const now = speed > 1 ? () => base + (Date.now() - base) * speed : () => Date.now();
  const r = runner(steps, { now });
  let finished = false, lastIdx = -1;

  el.appendChild(band({ title: 'روتين الصبح', sub: [N(String(Math.round(total / 60))), ' دقايق · من غير أدوات'], back: () => ctx.go('workout') }));
  const root = h('div', { class: 'hk-root bx-root' });
  el.appendChild(root);

  const ring = ringSvg(232, 14);
  const tNum = h('b', { class: 'num bx-clock' }, fmtClock(steps[0].dur));
  const tTag = h('span', { class: 'bx-tag' }, KIND_TAG[steps[0].kind]);
  const nameEl = h('h4', { class: 'bx-name' });
  const subEl = h('p', { class: 'wk-muted bx-sub' });
  const vidEl = h('div', { class: 'bx-vids bx-now-vid' });
  let vidIdx = -1;
  const nextEl = h('p', { class: 'hk-next' });
  const playIco = h('span', { class: 'bx-pi', 'aria-hidden': 'true' }, ico('play'));
  const play = h('button', { type: 'button', class: 'btn bx-play', dataset: { fk: 'mo-play' }, onclick: () => toggle() }, playIco, h('span', {}, 'ابدأ'));
  const prev = h('button', { type: 'button', class: 'ibtn glass wk-flip bx-ctl', 'aria-label': 'الخطوة اللي فاتت', onclick: () => { r.jump(-1); moved(); } }, ico('skip'));
  const skip = h('button', { type: 'button', class: 'ibtn glass bx-ctl', 'aria-label': 'تخطّي للخطوة الجاية', onclick: () => { if (r.jump(1) === 'finished') done(); else moved(); } }, ico('skip'));
  const list = h('ol', { class: 'hk-blocks' });
  const summary = h('div', { class: 'bx-summary', hidden: true, 'aria-live': 'polite' });
  const player = h('section', { class: 'glass wk-card hk-player bx-player', 'aria-labelledby': 'mo-pl-h' },
    h('h3', { id: 'mo-pl-h' }, 'روتين النهارده', h('small', {}, N(String(steps.length)), ' خطوات')),
    h('div', { class: 'bx-stage' },
      h('div', { class: 'wk-ring hk-ring bx-ring', role: 'timer', 'aria-label': 'الوقت الفاضل في الخطوة' }, ring.svg, h('div', { class: 'c' }, tNum, tTag)),
      h('div', { class: 'bx-info', 'aria-live': 'polite' }, nameEl, subEl, vidEl, nextEl)),
    h('div', { class: 'wk-rx-ctrls bx-ctrls' }, prev, play, skip),
    summary, list);
  root.appendChild(player);
  if (jointPain) root.appendChild(h('p', { class: 'wk-muted' }, 'آخر حصة ملاكمة قلت فيها «فيه وجع»: الثبات على المفاصل متشال لحد ما تقول «تمام».'));
  root.appendChild(h('section', { class: 'glass wk-card hk-tips' }, h('h3', {}, 'قواعد'),
    h('ul', {}, h('li', {}, 'كله بمجهود خفيف لمتوسط: الهدف التعوّد مش التعب.'),
      h('li', {}, 'الأربع والخميس من غير ثبات على المفاصل (إيدك بتشتغل في بلوك القبضة).'),
      h('li', {}, 'عندك جردل رز؟ حط إيدك جواه وافتح واقفل ولف بدل الفوطة.')),
    h('div', { class: 'bx-vids' }, videoLink('grip.rice', { name: 'تمرين جردل الرز' }))));

  const signal = (kind) => { bell(ctx, kind); buzz(kind === 'end' ? [200, 100, 200] : 60); };
  const wake = (on) => keepAwake(!!on, 'morning');
  function toggle() {
    if (finished) return;
    unlock();
    const was = r.s.started;
    r.toggle();
    if (r.running()) { if (!was) signal('start'); wake(true); } else wake(false);
    paint();
  }
  function moved() { if (r.running()) signal('soft'); paint(); }
  function tick() {
    if (finished) return;
    const res = r.tick();
    if (res.finished) { signal('end'); done(); return; }
    if (res.moved) signal('soft');
    paint();
  }
  async function done() {
    if (finished) return;
    finished = true; wake(false);
    const log = withDay(ctx.settings.get(MORNING_KEY), today);
    try { await ctx.settings.set(MORNING_KEY, log); } catch { /* settings are best effort */ }
    paint();
    summary.hidden = false;
    summary.append(h('div', { class: 'bx-sum' },
      h('div', {}, h('small', {}, 'ورا بعض'), h('b', {}, N(String(morningStreak(log, today))), h('small', {}, ' يوم'))),
      h('div', {}, h('small', {}, 'آخر 7 أيام'), h('b', {}, N(String(morningWeek(log, today))), h('small', {}, ' من 7')))));
    ctx.toast('روتين الصبح اتسجّل');
  }
  function paint() {
    const s = r.s, p = steps[s.idx], nx = steps[s.idx + 1], left = r.left();
    tNum.textContent = fmtClock(finished ? 0 : left);
    tTag.textContent = finished ? 'خلصت' : KIND_TAG[p.kind];
    nameEl.textContent = finished ? 'برافو' : p.label;
    subEl.textContent = finished ? 'شوفك بكرة الصبح.' : p.sub;
    if (vidIdx !== (finished ? -2 : s.idx)) { vidIdx = finished ? -2 : s.idx; vidEl.textContent = ''; const vl = !finished && p.video ? videoLink(p.video, { name: p.label }) : null; if (vl) vidEl.appendChild(vl); vidEl.hidden = !vl; }
    nextEl.textContent = finished ? '' : nx ? `الجاي: ${nx.label}` : 'آخر خطوة';
    ring.set(finished ? 1 : (p.dur - left) / p.dur, finished ? 'var(--ok-c)' : KIND_COLOR[p.kind]);
    const running = r.running();
    play.lastChild.textContent = finished ? 'خلصت' : running ? 'وقّف' : s.started ? 'كمّل' : 'ابدأ';
    if (playIco.dataset.i !== String(running)) { playIco.dataset.i = String(running); fill(playIco, ico(running ? 'pause' : 'play')); }
    play.setAttribute('aria-pressed', String(running));
    play.disabled = finished; prev.disabled = finished || s.idx === 0; skip.disabled = finished;
    if (lastIdx !== s.idx || finished) {
      lastIdx = s.idx;
      list.textContent = '';
      steps.forEach((x, i) => {
        const cur = !finished && i === s.idx, ok = finished || i < s.idx;
        list.appendChild(h('li', { class: cur ? 'cur' : ok ? 'done' : '', 'aria-current': cur ? 'step' : null, style: `--k:${KIND_COLOR[x.kind]}` },
          h('span', { class: 'ck', 'aria-hidden': 'true' }, ok ? ico('check') : null), h('span', {}, x.label), h('small', { class: 'num' }, fmtClock(x.dur))));
      });
    }
  }
  paint();
  const iv = setInterval(tick, 250);
  const onVis = () => { if (document.visibilityState === 'visible') { tick(); if (r.running()) wake(true); } };
  document.addEventListener('visibilitychange', onVis);
  return () => { clearInterval(iv); document.removeEventListener('visibilitychange', onVis); wake(false); };
}
