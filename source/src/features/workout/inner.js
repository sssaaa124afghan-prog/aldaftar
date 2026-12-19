// #/workout/inner — «المقاتل من جوه» (fight5 plan, 19/12/2026): today's mental-toughness checklist + sleep, the commitment
// rate (7 / 30 days), the title earned over time, a 3-night short-sleep warning and the «خفت منها وعملتها» log.
// Pure parts: inner-plan.js. Stored in settings (INNER_KEY); «روتين الصبح» is read from its own log.
import './inner.css';
import { h, N, ico, band } from './view.js';
import { haptic } from '../../ui/anim.js';
import * as L from './logic.js';
import { loadProgram } from './store.js';
import { MORNING_KEY, cleanLog } from './morning-plan.js';
import { INNER_KEY, SLEEP_MIN, TITLES, QUALIFY, cleanInner, habitsFor, habitDone, dayScore, adherence, qualifyingDays,
  titleFor, innerStreak, sleepAlert, fearLog } from './inner-plan.js';

const DMY = (d) => { const [, m, dd] = d.split('-'); return `${+dd}/${+m}`; };

function optsOf(ctx, program) {
  const td = ctx.settings.get('trainingDays');
  return { trainDays: Array.isArray(td) ? td : [], boxDow: L.programFlags(program || {}).heartDow ?? null };
}
function stateOf(ctx, program) {
  const today = ctx.today();
  const log = cleanInner(ctx.settings.get(INNER_KEY));
  const mDays = new Set(cleanLog(ctx.settings.get(MORNING_KEY)));
  const opts = optsOf(ctx, program);
  const q = qualifyingDays(log, today, opts, mDays);
  return { today, log, mDays, opts, q, t: titleFor(q), w: adherence(log, today, 7, opts, mDays), m: adherence(log, today, 30, opts, mDays),
    streak: innerStreak(log, today, opts, mDays), sd: dayScore(log, today, opts, mDays) };
}

/** Card for the workout overview: title + 7-day commitment + today's count. */
export function innerCard(ctx, program) {
  const st = stateOf(ctx, program);
  return h('a', { class: 'wk-recov glass', href: '#/workout/inner', dataset: { fk: 'inner' } },
    h('span', { class: 'ic' }, ico('flame')),
    h('span', { class: 'grow' }, h('b', {}, 'المقاتل من جوه · ', st.t.title),
      h('small', {}, 'النهارده ', N(`${st.sd.done}/${st.sd.total}`), ' · التزام الأسبوع ', N(`${st.w.pct}%`))),
    ico('chevron'));
}

export async function renderInner(el, ctx) {
  const { program } = await loadProgram(ctx.db).catch(() => ({ program: null }));
  const root = h('div', { class: 'in-root' });
  el.append(band({ title: 'المقاتل من جوه', sub: 'صلابة · شجاعة · نوم', back: () => ctx.go('workout') }), root);

  const save = async (mut) => {
    const today = ctx.today();
    const log = cleanInner(ctx.settings.get(INNER_KEY));
    const e = { ...(log[today] || {}) };
    mut(e);
    const next = cleanInner({ ...log, [today]: e });
    try { await ctx.settings.set(INNER_KEY, next); } catch { ctx.toast('مقدرتش أحفظ، جرّب تاني'); return false; }
    return true;
  };

  function draw() {
    root.textContent = '';
    const st = stateOf(ctx, program);
    const e = st.log[st.today] || {};
    const hs = habitsFor(st.today, st.opts);

    // ── title + commitment ──
    const pct = Math.round(st.t.progress * 100);
    root.appendChild(h('section', { class: 'glass wk-card in-title', 'aria-labelledby': 'in-t-h' },
      h('p', { class: 'in-lv' }, 'المستوى ', N(String(st.t.level)), ' من ', N(String(TITLES.length))),
      h('h2', { id: 'in-t-h' }, st.t.title),
      st.t.next ? h('div', { class: 'in-bar', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(pct), 'aria-label': `التقدم للقب ${st.t.next}` },
        h('span', { style: `width:${pct}%` })) : null,
      h('p', { class: 'wk-muted' }, st.t.next ? ['', N(String(st.t.have)), ' يوم ملتزم · اللقب الجاي «', st.t.next, '» بعد ', N(String(st.t.need - st.t.have)), ' يوم']
        : ['وصلت لأعلى لقب · ', N(String(st.t.have)), ' يوم ملتزم']),
      h('div', { class: 'in-stats' },
        h('div', {}, h('small', {}, 'التزام 7 أيام'), h('b', {}, N(`${st.w.pct}%`))),
        h('div', {}, h('small', {}, 'التزام 30 يوم'), h('b', {}, N(`${st.m.pct}%`))),
        h('div', {}, h('small', {}, 'ورا بعض'), h('b', {}, N(String(st.streak)), h('small', {}, ' يوم')))),
      h('p', { class: 'wk-muted in-rule' }, 'اليوم بيتحسب «ملتزم» لو عملت ', N(`${Math.round(QUALIFY * 100)}%`), ' من عاداته أو أكتر. اللقب مبيتسحبش لو فوّت يوم.')));

    if (sleepAlert(st.log, st.today)) root.appendChild(h('section', { class: 'glass wk-card hk-doc soft in-warn', role: 'note' },
      h('h3', {}, 'نومك أقل من ', N(String(SLEEP_MIN)), ' ساعات 3 أيام ورا بعض'),
      h('p', {}, 'ده أكتر حاجة بتنزّل التيستوستيرون وبتبوّظ التعافي. نام بدري النهارده، وخفّف جولات الشوال لو حاسس بتقل.')));

    // ── today's checklist ──
    const list = h('ul', { class: 'in-list' });
    for (const hb of hs) {
      const done = habitDone(hb, e, st.today, st.mDays);
      const row = h('li', { class: done ? 'done' : '' });
      if (hb.id === 'sleep') {
        const inp = h('input', { type: 'number', inputmode: 'decimal', min: '0', max: '16', step: '0.5', value: e.sleep ?? '', 'aria-label': 'ساعات النوم امبارح', class: 'in-num' });
        inp.addEventListener('change', async () => { const v = Math.round(+inp.value * 2) / 2; if (await save((x) => { if (v > 0 && v <= 16) x.sleep = v; else delete x.sleep; })) draw(); });
        row.append(h('span', { class: 'in-ck', 'aria-hidden': 'true' }, done ? ico('check') : null),
          h('span', { class: 'grow' }, h('b', {}, hb.label), h('small', {}, 'نمت كام ساعة امبارح؟')), inp, h('small', {}, 'س'));
      } else if (hb.auto) {
        row.append(h('span', { class: 'in-ck', 'aria-hidden': 'true' }, done ? ico('check') : null),
          h('span', { class: 'grow' }, h('b', {}, hb.label), h('small', {}, hb.hint)),
          done ? null : h('a', { class: 'btn ghost sm', href: '#/workout/morning' }, 'ابدأه'));
      } else {
        const btn = h('button', { type: 'button', class: 'in-tap', 'aria-pressed': String(done), dataset: { fk: `in-${hb.id}` },
          onclick: async () => { if (await save((x) => { if (x[hb.id]) delete x[hb.id]; else x[hb.id] = true; })) { if (!done) haptic('light'); draw(); } } },
        h('span', { class: 'in-ck', 'aria-hidden': 'true' }, done ? ico('check') : null),
        h('span', { class: 'grow' }, h('b', {}, hb.label), h('small', {}, hb.hint)));
        row.append(btn);
      }
      list.appendChild(row);
    }
    root.appendChild(h('section', { class: 'glass wk-card', 'aria-labelledby': 'in-d-h' },
      h('h3', { id: 'in-d-h' }, 'النهارده', h('small', {}, N(`${st.sd.done}/${st.sd.total}`))), list,
      hs.some((x) => x.id === 'commit') ? null : h('p', { class: 'wk-muted' }, 'جولة الالتزام بتظهر في أيام التمرين بس.')));

    // ── fear log ──
    const ta = h('textarea', { rows: '2', maxlength: '200', class: 'in-fear', placeholder: 'مثلاً: كلمت المدير في موضوع كنت بأجّله', 'aria-label': 'حاجة خفت منها وعملتها النهارده' });
    ta.value = e.fear || '';
    const fl = fearLog(st.log, 7);
    root.appendChild(h('section', { class: 'glass wk-card', 'aria-labelledby': 'in-f-h' },
      h('h3', { id: 'in-f-h' }, 'خفت منها وعملتها'),
      h('p', { class: 'wk-muted' }, 'الشجاعة عادة: كل ما تسجّل مواجهة، الخوف الجاي بيصغر.'),
      ta, h('div', { class: 'btn-row' }, h('button', { type: 'button', class: 'btn sm', onclick: async () => {
        const v = ta.value.trim();
        if (await save((x) => { if (v) x.fear = v; else delete x.fear; })) { ctx.toast(v ? 'اتسجّلت' : 'اتمسحت'); draw(); }
      } }, 'احفظ')),
      fl.length ? h('ul', { class: 'in-flog' }, ...fl.map((f) => h('li', {}, h('small', { class: 'num' }, DMY(f.day)), ' ', f.text))) : null));

    // ── titles ladder ──
    root.appendChild(h('section', { class: 'glass wk-card hk-tips', 'aria-labelledby': 'in-l-h' },
      h('h3', { id: 'in-l-h' }, 'الألقاب'),
      h('ol', { class: 'in-ladder' }, ...TITLES.map((x, i) => h('li', { class: i + 1 < st.t.level ? 'got' : i + 1 === st.t.level ? 'cur' : '' },
        h('b', {}, x.name), h('small', {}, x.days ? [N(String(x.days)), ' يوم ملتزم'] : 'البداية'))))));
  }
  draw();
}

