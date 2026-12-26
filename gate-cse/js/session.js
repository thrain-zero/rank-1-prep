/* Sets of questions: drills, tests, and the timing report that ends every one of them. */
const say = t => { $('#live').textContent = t; }, mmss = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }, secs = s => s < 60 ? Math.round(s) + ' s' : mmss(s) + ' min';
const long = s => { s = Math.round(s); const m = Math.floor(s / 60), r = s % 60; return [m ? m + ' min' : '', r || !m ? r + ' s' : ''].filter(Boolean).join(' '); }, pts = x => (Math.round(x * 100) / 100).toFixed(2).replace(/\.?0+$/, '').replace('-', '−');

/* a stopwatch that stands still while the page is hidden */
function Watch() {
  let t = 0, at = null; const on = () => { if (at === null) at = performance.now(); }, off = () => { if (at !== null) { t += performance.now() - at; at = null; } }, see = () => document.hidden ? off() : on(), read = () => (t + (at === null ? 0 : performance.now() - at)) / 1000;
  document.addEventListener('visibilitychange', see); see(); return { read, lap() { const s = read(); t = 0; if (at !== null) at = performance.now(); return s; }, end() { off(); document.removeEventListener('visibilitychange', see); } };
}
let ticker = null, watch = null, keyFn = null;
const leave = () => { clearInterval(ticker); ticker = null; watch?.end(); watch = null; keyFn = null; busy = false; };
addEventListener('keydown', e => { if (keyFn && !e.ctrlKey && !e.metaKey && !e.altKey && !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) keyFn(e); });

/* ---- choosing questions: every kind takes a turn, the ones not seen for longest first ---- */
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const kindOf = k => { const x = k.split(':'); return x[0] === 'g' ? x.slice(0, 4).join(':') : x.slice(0, 3).join(':'); };
const idOf = k => fromKey(k)?.id; // which item of a word list or a text it is, if it is one
function keysFor(t, l, n, not = [], used = []) {
  const last = P.sets.slice(-20).flatMap(s => s.q.map(x => kindOf(x[0]))).concat(not), ago = id => last.lastIndexOf(id), old = a => shuffle(a).sort((x, y) => ago(x) - ago(y)), gen = old(K.TIER[t][l - 1].map((_, v) => `g:${t}:${l}:${v}`)), wr = old(WRITTEN[t].map((x, i) => x.l === l ? `w:${t}:${i}` : '').filter(k => k && !not.includes(k)));
  const take = Math.min(wr.length, Math.max(n >= 4 ? 1 : Math.random() < .25 ? 1 : 0, Math.floor(n / 5))), o = wr.slice(0, take); for (let i = 0; o.length < n; i++) o.push(gen[i % gen.length]); 
  const now = new Set(used.map(idOf)), old2 = new Set(P.sets.slice(-20).flatMap(s => s.q.filter(x => x[0].startsWith(`g:${t}:`)).map(x => idOf(x[0]))));
  return shuffle(o).map(k => { let y, id; for (let i = 0; i < 24; i++) { y = `${k}:${rnd()}`; if (k[0] === 'w' || !(id = idOf(y)) || !now.has(id) && (i > 11 || !old2.has(id))) break; } now.add(id); return y; }); // an item of a list comes once in a round, and new ones first
}

/* ---- question card ---- */
const plain = h => { const d = document.createElement('div'); d.innerHTML = h.replace(/<br>/g, ' '); return d.textContent; }, L4 = 'abcd';
const KIND = { mcq: '<b>Choose one.</b> A wrong answer costs marks in the exam.', msq: '<b>Choose all that are right.</b> One or more. Nothing is lost for a wrong answer.', nat: '<b>Type a number.</b> Nothing is lost for a wrong answer.' };
const optHTML = (q, cls = () => '', off) => `<div class="opts ${q.k === 'msq' ? 'ms' : ''} ${q.pic ? 'pics' : ''}">${q.o.map((o, i) => `<button class="opt ${cls(i)}" data-i="${i}" ${off ? 'disabled' : ''} ${q.k === 'msq' ? `aria-pressed="${/sel/.test(cls(i))}"` : ''}><i>${L4[i]}</i><span>${o}</span></button>`).join('')}</div>`;
const numHTML = (v = '') => `<form class="num" novalidate><label for="na">Your answer</label><input id="na" type="text" inputmode="decimal" autocomplete="off" value="${v}"><button type="button" class="btn alt" id="sgn" aria-label="Change the sign">±</button><p class="err" id="ne" role="alert"></p></form>`;
const readNum = s => { const x = s.trim().replace(/−/g, '-').replace(/^\+/, '').replace(/^(-?)\./, '$10.').replace(/\.$/, ''); return /^-?\d{1,15}(\.\d{1,6})?$/.test(x) ? x : null; };
const solution = q => q.k === 'nat' ? K.neg(q.a) : q.k === 'mcq' ? q.pic ? 'option ' + L4[q.a] : q.o[q.a] : q.a.map(i => L4[i]).join(' and ').replace(/ and (?=.* and )/g, ', '), mine2 = (q, a) => a === null ? '' : q.k === 'nat' ? K.neg(a) : q.k === 'msq' ? a.map(i => L4[i]).join(', ') : L4[a];
const whyHTML = (q, a, extra = '') => { const ok = hit(q, a); return `<div class="why ${ok ? 'ok' : 'no'}"><h3>${ok ? 'Right' : (a === null ? 'Skipped. ' : '') + 'Answer: ' + solution(q)}</h3>${q.e || ''}${extra}</div>`; };
const marked = (q, a) => i => { const yes = q.k === 'msq' ? q.a.includes(i) : i === q.a, on = q.k === 'msq' ? (a || []).includes(i) : i === a; return (yes ? 'right' : on ? 'wrong' : '') + (q.k === 'msq' && on ? ' sel' : '') + (q.k === 'msq' && yes && !on && a ? ' miss' : ''); };
const PAPER = `<section class="paper" aria-labelledby="pnh"><h3 id="pnh">Pen and paper</h3><textarea id="pn" aria-labelledby="pnh" spellcheck="false" autocomplete="off" autocapitalize="off"></textarea><div class="chips">${['→', '|', '=', '×', '÷', '≤', '₂'].map(c => `<button class="chip" data-c aria-label="Type ${c === '|' ? 'a vertical line' : c}">${c}</button>`).join('')}<button class="chip" id="pnc">Clear</button></div></section>`;
function paper(text, on) { const p = $('#pn'), k = $('.paper .chips'); if (!p) return; p.value = text || ''; const tell = () => on && on(p.value); p.oninput = tell; k.onmousedown = e => e.preventDefault(); k.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'pnc') p.value = ''; else p.setRangeText(b.textContent, p.selectionStart, p.selectionEnd, 'end'); p.focus({ preventScroll: true }); tell(); }; }
const optKey = f => e => { if (e.key.length !== 1) return; const k = '1234'.indexOf(e.key), j = L4.indexOf(e.key.toLowerCase()); if (k >= 0) f(k); else if (j >= 0) f(j); };
const onNum = f => { const i = $('#na'), tell = () => { $('#ne').textContent = ''; f(i.value); }; i.oninput = tell; $('#sgn').onclick = () => { i.value = /^\s*[-−]/.test(i.value) ? i.value.replace(/^\s*[-−]/, '') : '-' + i.value.trim(); tell(); i.focus(); }; return i; };

/* ---- a round of questions: topic drills, mistakes, your own set ---- */
function round({ t, l, keys, title, kind, quit, again }) {
  leave(); busy = true; watch = Watch(); const got = [], N = keys.length; let i = 0, read = 0, done = true;
  const finish = () => { if (!got.length) { leave(); return quit(); } if (done) read += watch.lap(); close(cleanSet({ d: Date.now(), k: kind, t, l, q: got, rd: read, of: N }), again); };
  const next = () => {
    while (i < keys.length && !fromKey(keys[i])) { delete P.mist[keys[i]]; keys.splice(i, 1); } if (i >= keys.length) return finish();
    const q = fromKey(keys[i]), sec = aimOf(q.t, q.l), gap = watch.lap(); if (got.length) read += gap; done = false; let sel = [];
    app.innerHTML = `<div class="${lineOf(q.t).c}"><div class="w body"><div class="meta"><span>${title}</span><span>${i + 1} of ${keys.length} · <b id="ck">0:00</b></span></div><div class="bar"><i id="tm" style="width:100%"></i></div><div class="pnp"><div><div class="stem">${q.s || ''}</div><p class="ask">${q.q}</p><p class="kd">${KIND[q.k]}</p></div>${PAPER}<div>${q.k === 'nat' ? numHTML() : optHTML(q)}<div id="fb"></div><div class="acts" id="ac">${q.k === 'mcq' ? '' : '<button class="btn c" id="chk" disabled>Check</button>'}<button class="btn alt" id="sk">Skip</button><button class="btn alt" id="qt">${got.length ? 'End set and see report' : 'Leave'}</button></div></div></div></div></div>`;
    paper(); scrollTo(0, 0); clearInterval(ticker); const tm = () => { const s = watch.read(), b = $('#tm'); if (b) { b.style.width = Math.max(0, 100 - s / sec * 100) + '%'; $('#ck').textContent = mmss(s); } }; tm(); ticker = setInterval(tm, 200);
    const answer = a => {
      if (done) return; done = true; clearInterval(ticker); const s = watch.lap(), ok = hit(q, a); got.push([q.key, s, a]); P.n++; miss(q.key, !ok); save(); keyFn = null;
      if (q.k === 'nat') { const b = $('#na'); b.disabled = true; $('#sgn').remove(); b.classList.add(ok ? 'right' : 'wrong'); } else { const f = marked(q, a); app.querySelectorAll('.opt').forEach((b, j) => { b.disabled = true; b.className = 'opt ' + f(j); }); }
      $('#sk').remove(); $('#chk')?.remove(); $('#qt').textContent = 'End set and see report'; if (i + 1 >= keys.length) $('#qt').remove();
      $('#fb').innerHTML = whyHTML(q, a, `<p class="say">${secs(s)}. Target ${secs(sec)}.</p>`) + `<div class="acts"><button class="btn c" id="nq">${i + 1 < keys.length ? 'Next' : 'See report'}</button></div>`; $('#nq').onclick = () => { i++; next(); }; $('#nq').focus({ preventScroll: true }); $('#fb').scrollIntoView({ block: 'nearest' }); say(ok ? 'Right' : (a === null ? 'Skipped. ' : 'Wrong. ') + 'Answer: ' + plain(solution(q)));
    };
    if (q.k === 'nat') { const n = onNum(v => { $('#chk').disabled = !v.trim(); }), go = () => { const x = readNum(n.value); if (x === null) { $('#ne').textContent = 'Type a number, such as 42 or -7.'; n.focus(); return; } answer(x); }; $('.num').onsubmit = e => { e.preventDefault(); if (n.value.trim()) go(); }; $('#chk').onclick = go; n.focus({ preventScroll: true }); }
    else { const tap = k => { if (done || k >= q.o.length) return; if (q.k === 'mcq') return answer(k); sel = sel.includes(k) ? sel.filter(x => x !== k) : [...sel, k].sort(); app.querySelectorAll('.opt').forEach((b, j) => { b.classList.toggle('sel', sel.includes(j)); b.setAttribute('aria-pressed', sel.includes(j)); }); $('#chk').disabled = !sel.length; }; $('.opts').onclick = e => { const b = e.target.closest('.opt'); if (b) tap(+b.dataset.i); }; keyFn = optKey(tap); if (q.k === 'msq') $('#chk').onclick = () => answer(sel); }
    $('#sk').onclick = () => answer(null); $('#qt').onclick = finish;
  };
  next();
}
const SIZES = [5, 10, 20]; let roundSize = 10;
function drill(t, l, n = roundSize) { round({ t, l, keys: keysFor(t, l, n), title: STOPS[t].full + ' · ' + LV[l - 1], kind: 'drill', quit: () => stopPage(t, 'drill'), again: () => drill(t, l, n) }); }

/* ---- the end of every set: store it, then show the report ---- */
const right = s => s.q.filter(x => { const q = fromKey(x[0]); return q && hit(q, x[2]); }).length;
function close(s, again) {
  leave(); if (s.k === 'drill' && !s.of && right(s) / s.q.length >= .8) { const a = P.lv[s.t] || [0, 0, 0]; a[s.l - 1] = 1; P.lv[s.t] = a; }
  while (P.sets.some(x => x.d === s.d)) s.d++; P.sets.push(s); P.sets = P.sets.slice(-MAXSETS); save(); keepStorage(); fresh = { d: s.d, again }; nav('report-' + s.d);
}
let fresh = null;                                            // the set that has just ended, with a way to start another like it
const setName = s => s.k === 'mock' ? EXAM[s.x].name : s.k === 'mist' ? 'Mistakes redone' : s.k === 'mix' ? 'Your own set' : STOPS[s.t].full;
function report(d) {
  const s = P.sets.find(x => x.d === d); if (!s) return nav('reports'); const rows = s.q.map(([k, sec, a], i) => { const q = fromKey(k); return q && { q, sec, a, i, ok: hit(q, a), aim: aimOf(q.t, q.l) }; }).filter(Boolean), n = rows.length; if (!n) return nav('reports');
  const mock = s.k === 'mock', X = EXAM[s.x], r = rows.filter(x => x.ok).length, blank = rows.filter(x => x.a === null).length, w = n - r - blank, tot = rows.reduce((a, x) => a + x.sec, 0), pass = s.k === 'drill' && !s.of && r / n >= .8, L = s.t ? lineOf(s.t) : null, now = fresh?.d === d, mixed = !s.t, marks = rows.reduce((a, x) => a + marksFor(x.q, x.a), 0), lostM = rows.reduce((a, x) => a - Math.min(0, marksFor(x.q, x.a)), 0);
  const goal = rows.reduce((a, x) => a + x.aim, 0), slow = rows.slice().sort((a, b) => b.sec - a.sec)[0], mx = Math.max(...rows.map(x => Math.max(x.sec, x.aim)), 1), lost = rows.filter(x => !x.ok && x.a !== null).reduce((a, x) => a + x.sec, 0);
  const head = mock ? `${X.name}: your marks` : s.of ? 'Set ended early' : mixed ? setName(s) : pass ? (s.l === 2 ? STOPS[s.t].full + ': cleared' : LV[s.l - 1] + ' cleared') : 'Not yet', sub = s.t ? `${STOPS[s.t].full} · ${LV[s.l - 1]}` : '';
  const row = x => `<span class="no">${x.i + 1}${mixed ? ` <small>${STOPS[x.q.t].n}</small>` : ''}</span><span class="rs ${x.ok ? 'ok' : 'no'}">${x.ok ? '✓' : x.a === null ? '–' : '✗'}</span><span class="tk"><i style="width:${x.sec / mx * 100}%"></i><u style="left:${x.aim / mx * 100}%"></u></span><span class="tv">${secs(x.sec)}</span>`;
  const by = {}; if (mixed) rows.forEach(x => { const b = by[x.q.t] = by[x.q.t] || { r: 0, n: 0, s: 0 }; b.n++; b.r += x.ok; b.s += x.sec; }); const ts = ORDER.filter(t => by[t]), weak = ts.filter(t => by[t].r < by[t].n).sort((a, b) => by[a].r / by[a].n - by[b].r / by[b].n).slice(0, 3), i = s.t ? ORDER.indexOf(s.t) : 0, nx = ORDER.slice(i + 1).concat(ORDER.slice(0, i)).find(x => !cleared(x));
  app.innerHTML = `<div class="${L ? L.c : ''}"><div class="top" ${L ? '' : 'style="--c:var(--ink);--ct:var(--bg)"'}><div class="w">${now ? '' : '<button id="bk">← Reports</button>'}<h1>${head}</h1>${sub ? `<p>${sub}</p>` : ''}</div></div><div class="w body">
  <div class="sum ${mock ? 'mk3' : ''}"><div><b>${mock ? pts(marks) : r}<span>/${mock ? X.max : n}</span></b><span>${mock ? `marks. ${r} right, ${w} wrong, ${blank} blank` : blank ? `right, ${blank} skipped` : 'right'}</span></div><div><b>${mmss(tot)}</b><span>total time</span></div><div><b>${secs(tot / n).replace(' min', '')}</b><span>a question. Target: ${secs(goal / n)}</span></div></div>
  ${mock ? `<p class="say">${lostM ? `Wrong answers cost ${pts(lostM)} marks and ${long(lost)}.` : 'No marks were lost for wrong answers.'}</p>` : !pass && s.t && !s.of ? '<p class="say">80% clears the level. Misses are saved in your mistakes list.</p>' : s.of ? `<p class="say">You did ${n} of ${s.of}. A level is cleared only by a full round.</p>` : ''}
  <h2>Time for each question</h2><p class="say">The small mark is the target. Open a row to see the question again.</p><div class="tq ${mixed ? 'mx' : ''}">${rows.map(x => `<details data-r="${x.i}"><summary aria-label="Question ${x.i + 1}${mixed ? ', ' + STOPS[x.q.t].n : ''}: ${x.ok ? 'right' : x.a === null ? 'skipped' : 'wrong'}, ${secs(x.sec)}">${row(x)}</summary><div class="dt"></div></details>`).join('')}</div>
  <p class="say">Slowest: question ${slow.i + 1}, ${long(slow.sec)}.${s.rd >= 1 ? ` Reading the answers took ${long(s.rd)} more. It is not in the total.` : ''}</p>
  ${mixed && ts.length > 1 ? `<h2>By topic</h2><div class="res">${ts.map(t => `<span>${STOPS[t].n}</span><div class="bar ${lineOf(t).c}"><i style="width:${by[t].r / by[t].n * 100}%"></i></div><b>${by[t].r}/${by[t].n}</b><em>${mmss(by[t].s)}</em>`).join('')}</div>` : ''}${mixed && weak.length ? `<h2>Fix these first</h2><div class="acts">${weak.map(t => `<button class="btn c ${lineOf(t).c}" data-t="${t}">${STOPS[t].n}</button>`).join('')}</div>` : ''}
  <div class="acts end">${pass && s.l < 3 ? `<button class="btn c" id="up">Go to ${LV[s.l]}</button>` : ''}${now && fresh.again || s.t ? `<button class="btn ${pass ? 'alt' : 'c'}" id="ag">New round</button>` : ''}${pass && s.l > 1 && nx ? `<button class="btn" id="ns">Next stop: ${STOPS[nx].n}</button>` : ''}${s.t && !pass ? '<button class="btn alt" id="ru">Read the concept again</button>' : ''}<button class="btn alt" id="mp">Map</button></div></div></div>`;
  app.querySelectorAll('.tq details').forEach(e => e.ontoggle = () => { const x = rows.find(z => z.i === +e.dataset.r), b = $('.dt', e); if (!e.open || b.innerHTML) return; b.innerHTML = `${x.q.s ? `<div class="stem">${x.q.s}</div>` : ''}<p class="ask">${x.q.q}</p>${x.q.k === 'nat' ? (x.a === null ? '' : `<p class="kd">Your answer: <b>${mine2(x.q, x.a)}</b></p>`) : optHTML(x.q, marked(x.q, x.a), true)}${whyHTML(x.q, x.a)}`; });
  const on = (z, f) => { const b = $(z); if (b) b.onclick = f; };
  on('#bk', () => nav('reports')); on('#up', () => drill(s.t, s.l + 1)); on('#ag', () => now && fresh.again ? fresh.again() : drill(s.t, s.l)); on('#ns', () => nav(nx)); on('#ru', () => { want = 'learn'; nav(s.t); }); on('#mp', () => nav(mapOf(s.x ? testTrack(s.x) : s.t ? trackOf(s.t) : secNow()))); app.querySelectorAll('[data-t]').forEach(b => b.onclick = () => nav(b.dataset.t));
}

/* ---- tests with GATE marking: one-mark questions first, then two-mark questions ---- */
/* the aptitude test: grammar, words and reading, four with numbers, and three from reasoning and space */
function aptKeys() { const g = id => shuffle(LINES.find(L => L.id === id).stops), rs = shuffle(['reason', 'space']), ts = shuffle([pickOf(['verbs', 'small', 'gram']), pickOf(['words', 'idiom']), pickOf(['read', 'order']), ...g('numb').slice(0, 2), g('chance')[0], g('shape')[0], ...g(rs[0]).slice(0, 2), g(rs[1])[0]]), out = []; ts.forEach((t, i) => out.push(keysFor(t, i < EXAM.A.one ? 2 : 3, 1, out.map(kindOf), out)[0])); return out; }
const pickOf = a => a[Math.floor(Math.random() * a.length)];
/* the mathematics test: every part gets about its share of the real paper, and its questions come from different lines while there are any */
const SHARE = { 'Discrete mathematics': 6, 'Linear algebra': 3, Calculus: 2, 'Probability and statistics': 4 };
function mathKeys() {
  const n = EXAM.N.n, parts = [...new Set(linesOf('ma').map(L => L.part))], out = [], q = parts.map(p => { const S = shuffle(linesOf('ma').filter(L => L.part === p)).map(L => shuffle(L.stops)); return Array.from({ length: 12 }, (_, i) => S.map(a => a[i])).flat().filter(Boolean); }), ts = parts.flatMap((p, i) => q[i].splice(0, SHARE[p])); while (ts.length < n) q.forEach(a => { if (ts.length < n && a.length) ts.push(a.shift()); });
  shuffle(ts).slice(0, n).forEach((t, i) => out.push(keysFor(t, i < EXAM.N.one ? 2 : 3, 1, out.map(kindOf), out)[0])); return out;
}
function mockKeys(x) { // which stops: C has every C stop, four of them twice, and two foundations. Data structures and algorithms leaves one stop out. The full test has each of these 25 stops once
  if (x === 'A') return aptKeys(); if (x === 'N') return mathKeys(); const of = (...ids) => LINES.filter(L => ids.includes(L.id)).flatMap(L => L.stops), cs = of('c', 'cmem'), ds = of('ds', 'algo', 'graph'), ts = shuffle(x === 'C' ? [...cs, ...shuffle(cs).slice(0, 4), ...shuffle(of('base')).slice(0, 2)] : x === 'D' ? shuffle(ds).slice(0, 15) : [...cs, ...ds]), out = [];
  ts.forEach((t, i) => out.push(keysFor(t, i < EXAM[x].one ? 2 : 3, 1, out.map(kindOf))[0])); return out;
}
function newMock(x) { const k = mockKeys(x); M = { x, k, a: k.map(() => null), f: [], i: 0, left: EXAM[x].min * 60, sp: k.map(() => 0), nt: {} }; saveM(); runMock(); }
function runMock() {
  leave(); busy = true; const X = EXAM[M.x]; let last = Date.now(), pal = false, ask = false; const empty = () => M.a.filter(a => a === null).length, sbt = () => `Submit with ${empty()} blank?`;
  const draw = () => {
    const q = fromKey(M.k[M.i]), a = M.a[M.i];
    app.innerHTML = `<div class="w body ${lineOf(q.t).c}"><div class="stick"><span><b>${M.i + 1}</b> of ${X.n}</span><span class="clock" id="ck">${mmss(M.left)}</span><button class="btn alt" id="pl" aria-expanded="${pal}">${pal ? 'Hide list' : 'All questions'}</button></div>${pal ? `<div class="pal">${M.k.map((k, i) => `<button data-n="${i}" class="${M.a[i] !== null ? 'an' : ''} ${M.f.includes(i) ? 'mk' : ''}" aria-label="Question ${i + 1}${M.a[i] !== null ? ', answered' : ''}${M.f.includes(i) ? ', marked' : ''}" aria-current="${i === M.i}">${i + 1}</button>`).join('')}</div><p class="say" style="margin-block:8px 16px">Dark: answered. Gold ring: marked.</p>` : ''}<p class="mrk">${worth(q)} ${worth(q) > 1 ? 'marks' : 'mark'}${q.k === 'mcq' ? `, −${worth(q)}/3 if wrong` : ', nothing lost if wrong'}</p><div class="pnp"><div><div class="stem">${q.s || ''}</div><p class="ask">${q.q}</p><p class="kd">${KIND[q.k].match(/<b>.*?<\/b>/)[0]}</p></div>${PAPER}<div>${q.k === 'nat' ? numHTML(a === null ? '' : a) : optHTML(q, i => (q.k === 'msq' ? (a || []).includes(i) : a === i) ? 'sel' : '')}</div></div><div class="acts"><button class="btn alt" id="pv" ${M.i ? '' : 'disabled'}>Back</button><button class="btn" id="nx" ${M.i < X.n - 1 ? '' : 'disabled'}>Next</button><button class="btn alt" id="mk">${M.f.includes(M.i) ? 'Unmark' : 'Mark for later'}</button><button class="btn alt" id="cl">Clear answer</button><button class="btn alt" id="sb">${ask ? sbt() : 'Submit'}</button></div></div>`;
    paper(M.nt[M.i], v => { M.nt[M.i] = v; saveM(); }); const set = v => { M.a[M.i] = v; saveM(); };
    const go = i => { M.i = i; ask = false; saveM(); draw(); scrollTo(0, 0); };
    if (q.k === 'nat') { const n = onNum(v => { const x = readNum(v); set(x); $('#ne').textContent = v.trim() && x === null && !/^[-−.+]$/.test(v.trim()) ? 'This is not a number yet, so it is not saved.' : ''; }); $('.num').onsubmit = e => { e.preventDefault(); if (M.i < X.n - 1) go(M.i + 1); }; }
    else { const tap = i => { const c = M.a[M.i]; if (q.k === 'mcq') set(i); else { const s = (c || []).includes(i) ? c.filter(x => x !== i) : [...(c || []), i].sort(); set(s.length ? s : null); } app.querySelectorAll('.opt').forEach((b, j) => { const on = q.k === 'mcq' ? j === M.a[M.i] : (M.a[M.i] || []).includes(j); b.classList.toggle('sel', on); if (q.k === 'msq') b.setAttribute('aria-pressed', on); }); }; $('.opts').onclick = e => { const b = e.target.closest('.opt'); if (b) tap(+b.dataset.i); }; }
    $('#pl').onclick = () => { pal = !pal; draw(); }; const pb = $('.pal'); if (pb) pb.onclick = e => { const b = e.target.closest('[data-n]'); if (b) go(+b.dataset.n); };
    $('#pv').onclick = () => go(M.i - 1); $('#nx').onclick = () => go(M.i + 1); $('#mk').onclick = () => { M.f = M.f.includes(M.i) ? M.f.filter(x => x !== M.i) : [...M.f, M.i]; saveM(); draw(); }; $('#cl').onclick = () => { set(null); draw(); }; $('#sb').onclick = () => { if (!ask) { ask = true; $('#sb').textContent = sbt(); } else finishMock(); };
  };
  draw(); let c = 0; ticker = setInterval(() => { const d = (Date.now() - last) / 1000; last = Date.now(); M.left -= d; M.sp[M.i] += d; const k = $('#ck'); if (k) k.textContent = mmss(M.left); if (++c % 10 === 0) saveM(); if (M.left <= 0) finishMock(); }, 500);
}
function finishMock() {
  const m = M, Q = m.k.map(fromKey), d = Date.now(); let s = 0; Q.forEach((q, i) => { s += marksFor(q, m.a[i]); miss(q.key, !hit(q, m.a[i])); });
  P.mocks.push({ d, x: m.x, s: Math.round(s * 100) / 100 }); P.n += m.a.filter(a => a !== null).length; M = null; saveM(); close(cleanSet({ d, k: 'mock', x: m.x, q: m.k.map((k, i) => [k, m.sp[i], m.a[i]]) }), null);
}
