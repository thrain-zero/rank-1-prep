/* The study plan. It always starts from today and shares out what is still open over the days that are left, so it is never behind.
   P.plan: { h: [hours a day, when it was set], done: { 'os:3': [1 or 0, when], 'c': [1, when] } }. A tick on a whole subject has only its id. */
(function (root) {
'use strict';
/* d: days from today to the exam. H: hours a day. S: [{ id, core, full }], the hours still open, in order. ga: the same for aptitude, which gets a slice of every learning day.
   Gives { learn, rev, blocks: [{ id, from, to, h }], gaDay, fit, catchup }. from and to are days counted from today. */
function schedule(d, H, S, ga) {
  const days = Math.max(0, d), rest = days ? 1 : 0, rev = days <= 2 ? 0 : Math.min(days - rest - 1, Math.max(1, Math.round(days * .25))), learn = days - rest - rev;
  const isCatch = i => learn > 7 && i % 7 === 6, work = Array.from({ length: learn }, (_, i) => i).filter(i => !isCatch(i)), core = S.reduce((a, s) => a + s.core, 0), full = S.reduce((a, s) => a + s.full, 0), all = work.length * H;
  const gc = ga.core, gf = ga.full, need = core + gc, most = full + gf, fit = !most ? 2 : all >= most ? 2 : need && all < need ? all / need : 1 + (all - need) / Math.max(1e-9, most - need);
  const size = s => fit >= 2 ? s.full : fit >= 1 ? s.core + (fit - 1) * (s.full - s.core) : s.core * fit, gaH = size(ga), gaDay = work.length ? gaH / work.length : 0, cap = Math.max(1e-9, H - gaDay), blocks = []; let at = 0;
  S.forEach(s => { const h = size(s); if (h <= 0 || !work.length) return; const last = work.length - 1, a = Math.min(last, Math.floor(at / cap + 1e-9)), b = Math.min(last, Math.max(a, Math.ceil((at + h) / cap - 1e-9) - 1)); at += h; blocks.push({ id: s.id, from: work[a], to: work[b], h }); });
  return { days, learn, rev, rest, blocks, gaDay, fit, all, need, most, end: at / cap, work: work.length, catchup: learn - work.length };
}
const api = { schedule }; root.PLANNER = api; if (typeof module !== 'undefined' && module) module.exports = api;
if (typeof document === 'undefined') return;

const { SUBJECTS, APT } = root.PLAN, ALL = [...SUBJECTS, APT], HOURS = [2, 3, 4, 6, 8, 10], core = x => x[0] === '*', nameT = x => x.replace(/^\*/, '');
const stopsOf = s => (s.on || []).flatMap(id => LINES.find(L => L.id === id)?.stops || []), ticked = k => !!(P.plan.done[k] || [0])[0], tick = (k, on) => { P.plan.done[k] = [on ? 1 : 0, Date.now()]; };
const hoursNow = () => (P.plan.h || [6])[0];
/* the part that is still open, from 0 to 1, and the same for core topics */
function open(s) {
  if (ticked(s.id)) return { core: 0, full: 0, left: [] }; const st = stopsOf(s); if (st.length) { const l = st.filter(t => !cleared(t)); return { core: s.h[0] * l.length / st.length, full: s.h[1] * l.length / st.length, left: l, n: st.length }; }
  const w = x => core(x) ? 2 : 1, idx = s.t.map((_, i) => i), l = idx.filter(i => !ticked(`${s.id}:${i}`)), c = idx.filter(i => core(s.t[i])), sum = a => a.reduce((n, i) => n + w(s.t[i]), 0);
  return { core: s.h[0] * l.filter(i => core(s.t[i])).length / c.length, full: s.h[1] * sum(l) / sum(idx), left: l, n: s.t.length };
}
const planNow = () => { const S = SUBJECTS.map(s => ({ id: s.id, ...open(s) })), g = open(APT); return { ...schedule(daysLeft(), hoursNow(), S.filter(s => s.left.length), g), S, g }; };
const day = i => dm(new Date().setHours(12, 0, 0, 0) + i * 864e5), span = (a, b) => a === b ? day(a) : `${day(a)} to ${day(b)}`, hrs = h => { const m = Math.max(5, Math.round(h * 12) * 5); return hm(m * 60); };
const by = id => ALL.find(s => s.id === id), link = t => `<a href="#${t}">${STOPS[t].full}</a>`, list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
/* what to do today: the next stops of the subject whose turn it is, and one bit of aptitude */
function today(R = planNow()) {
  const b = R.blocks[0], rows = [], L = daysLeft(); if (L < 0) return rows; if (L === 0) return [['red', 'Today', 'The exam', 'Easy questions first. Leave no MSQ and no number question empty.']];
  if (R.rest && L === 1) return [['red', 'Today', 'Rest', 'Read the rules cards once. No new topics. Put the admit card and your ID ready.']]; if (!R.learn || L <= R.rev + 1) return rows;
  if (b) { const s = by(b.id), o = open(s), len = Math.max(1, b.to - b.from + 1 - Math.floor((b.to - b.from + 1) / 7)), n = Math.min(4, Math.max(1, Math.ceil(o.left.length / len))), it = o.left.slice(0, n); rows.push([s.c, hrs(hoursNow() - R.gaDay), s.name, stopsOf(s).length ? `${list(it.map(link))}.` : `${list(it.map(i => nameT(s.t[i])))}. Not on this site yet, so use your book or class notes.`]); }
  if (R.g.left.length) { const st = stopsOf(APT), n = Math.max(1, Math.ceil(R.g.left.length / Math.max(1, R.work))), it = R.g.left.slice(0, st.length ? n : 1); rows.push([APT.c, hrs(R.gaDay), 'General aptitude', st.length ? `${list(it.map(link))}.` : `${nameT(APT.t[it[0]])}.`]); }
  const om = openMistakes().length; rows.push(['', '15 min', 'Yesterday’s mistakes', om ? `<a href="#mistakes">${om} to redo</a>.` : 'Nothing to redo now. Say yesterday’s rules from memory instead.']); return rows;
}
const todayHTML = r => `<ol class="sit tdy">${r.map(([c, w, t, x]) => `<li class="${c}"><small>${w}</small><b>${t}</b>${x}</li>`).join('')}</ol>`;
const homePlan = () => { const r = today(); return r.length ? `<div class="w secs"><h2>Today’s plan</h2>${todayHTML(r)}<p style="margin-top:16px"><a href="#plan">The whole plan, up to the exam</a></p></div>` : `<div class="w secs"><h2>The plan</h2><p><a href="#plan">Open the study plan</a></p></div>`; };

const marks = s => s.id === 'ga' ? '15 marks' : s.with === 'em' || s.with === 'dm' ? '13 marks, shared' : `${s.m[0]} to ${s.m[1]} marks${s.with ? ', shared' : ''}`;
function station(s, b, R) {
  const o = open(s), st = stopsOf(s), all = ticked(s.id), done = !o.left.length, n = (o.n || 0) - o.left.length, on = st.length > 0;
  const topics = on ? `<ul class="tps">${st.map(t => `<li>${link(t)}${cleared(t) ? ' <span class="ok" aria-label="cleared">✓</span>' : ''}</li>`).join('')}</ul>` : `<div class="tps">${s.t.map((x, i) => `<label class="ck"><input type="checkbox" data-t="${s.id}:${i}" ${all || ticked(`${s.id}:${i}`) ? 'checked' : ''} ${all ? 'disabled' : ''}><span>${core(x) ? `<b>${nameT(x)}</b>` : x}</span></label>`).join('')}</div>`;
  return `<li class="${s.c} ${done ? 'fin' : ''}" id="ps-${s.id}"><i></i><div class="ph"><small>${done ? 'Done' : b ? span(b.from, b.to) : s.id === 'ga' ? `Every learning day, about ${hrs(R.gaDay)}` : 'If time is left'}</small><h3>${s.name}</h3><p class="pm"><span>${marks(s)}</span>${b ? `<span>${Math.max(1, Math.round(b.h))} h</span>` : ''}<span class="${on ? 'on' : ''}">${on ? 'On this site' : 'Not on this site yet'}</span></p>${s.why ? `<p class="say">${s.why}${s.need.length ? ` Needs ${list(s.need.map(x => by(x).name))}.` : ''}</p>` : ''}
  <details data-d="${s.id}"><summary>${on ? `${st.filter(cleared).length} of ${st.length} stops cleared` : `${all ? s.t.length : n} of ${s.t.length} topics ticked`}</summary>${topics}<label class="ck know"><input type="checkbox" data-t="${s.id}" ${all ? 'checked' : ''}><span>I know this subject already. Take it out of the plan</span></label></details></div></li>`;
}
function planPage(opened = []) {
  const R = planNow(), H = hoursNow(), d = daysLeft(), left = R.S.filter(s => s.left.length), known = SUBJECTS.filter(s => !open(s).left.length), a = R.learn, r0 = today(R);
  const verdict = d < 1 ? '' : R.fit >= 2 ? `<b>Everything fits.</b> ${left.length || R.g.left.length ? `About ${Math.round(R.most)} hours of learning are open, and you have ${Math.round(R.all)}.` : 'Nothing is left to learn. Go on to full papers.'}` : R.fit >= 1 ? `<b>The core of every subject fits</b>, and ${R.fit > 1.9 ? 'nearly all' : R.fit > 1.6 ? 'most' : R.fit > 1.25 ? 'part' : 'a little'} of the rest. Learn the topics in bold first. You have ${Math.round(R.all)} hours. The core takes ${Math.round(R.need)}, everything takes ${Math.round(R.most)}.` : `<b>This is not enough time for every subject.</b> The core alone takes about ${Math.round(R.need)} hours, and you have ${Math.round(R.all)}. Tick what you know already, find more hours, or leave out the last subject and do the others well.`;
  app.innerHTML = `${bar('plan')}${plainTop('Study plan', d > 0 ? `${d} ${d === 1 ? 'day' : 'days'} to 6 February 2027. The plan starts again from today each time you open it.` : 'The CS papers were on 6 and 7 February 2027.')}<div class="w body pl">
  <p class="lab" id="phl">Hours you can study each day, all subjects together</p><div class="chips" id="phs" role="group" aria-labelledby="phl">${HOURS.map(h => `<button class="chip" data-h="${h}" aria-pressed="${h === H}">${h} h</button>`).join('')}</div>${verdict ? `<p class="vd" role="status">${verdict}</p>` : ''}
  ${r0.length ? `<h2>Today</h2>${todayHTML(r0)}` : ''}
  <h2>The path</h2><p class="say">One subject at a time, so that each needs only what came before it. Aptitude runs beside them all.${R.catchup ? ' Every seventh day is free, to catch up, redo mistakes and take one test.' : ''} Open a subject to see its topics. Bold ones are the core.</p>
  <ol class="path">${station(APT, null, R).replace('<li class="', '<li class="apt ')}${SUBJECTS.map(s => station(s, R.blocks.find(b => b.id === s.id), R)).join('')}
  ${R.rev ? `<li class="ink"><i></i><div class="ph"><small>${span(a, a + R.rev - 1)}</small><h3>Full papers and revision</h3><p class="say">One official past paper every second day: 3 hours, at the hour of your exam. On the day between, go through every mistake and read the rules of the weakest subject.</p><p class="pm"><a href="https://gate2027.iitm.ac.in/download">Official past papers with answers</a> <a href="https://gate2027.iitm.ac.in/mock_test_links">Official mock test</a></p></div></li>` : ''}${R.rest ? `<li class="ink"><i></i><div class="ph"><small>${day(d - 1)}</small><h3>Rest</h3><p class="say">Rules cards once. Admit card and ID ready. Sleep early.</p></div></li>` : ''}
  ${d >= 0 ? '<li class="ink end"><i></i><div class="ph"><small>6 and 7 February 2027</small><h3>The exam</h3><p class="say">You sit one of the three sessions. The admit card says which one.</p></div></li>' : ''}</ol>
  <h2>How to use the 3 hours</h2><ul class="tips"><li><b>Aptitude first, about 20 minutes.</b> 10 questions, 15 marks. It warms you up, and the marks are the same for everybody.</li><li><b>Round one, about 90 minutes.</b> Go through all the others once. Do only what you can start at once, and mark the rest.</li><li><b>Round two, about 55 minutes.</b> Back to the marked ones, two-mark questions first.</li><li><b>Last 15 minutes.</b> Fill every empty MSQ and number question, because a wrong one costs nothing. Guess an MCQ only when you can rule out two options.</li><li>There is a calculator on the screen. Your own is not allowed.</li></ul>
  <p class="say" style="margin-top:26px">The marks for general aptitude (15) and engineering mathematics (13) are official: <a href="https://gate2027.iitm.ac.in/static/doc/IB/GATE2027-IB.pdf">GATE 2027 brochure</a>. The other ranges are <a href="https://www.pw.live/gate/exams/gate-cse-subject-wise-weightage">estimates by Physics Wallah</a> from earlier papers. The hours are estimates made for this site. Topics follow the <a href="https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/CS_GATE2027_Syllabus.pdf">official 2027 syllabus</a>. Checked on 25 December 2026.</p></div>`;
  const ds = () => [...app.querySelectorAll('.path details[open]')].map(e => e.dataset.d); app.querySelectorAll('.path details').forEach(e => { if (opened.includes(e.dataset.d)) e.open = true; });
  const redraw = f => { const o = ds(), y = scrollY; save(); planPage(o); scrollTo(0, y); f && $(f)?.focus({ preventScroll: true }); };
  $('#phs').onclick = e => { const b = e.target.closest('[data-h]'); if (b) { P.plan.h = [+b.dataset.h, Date.now()]; redraw(`#phs [data-h="${b.dataset.h}"]`); } };
  $('.path').onchange = e => { const k = e.target.dataset.t; if (k) { tick(k, e.target.checked); redraw(`[data-t="${k}"]`); } };
}
Object.assign(root, { planPage, homePlan, planNow });
})(typeof window !== 'undefined' ? window : globalThis);
