/* Sets of questions: drills, puzzle sets, mocks, and the timing report that ends every one of them. */
const say = t => { $('#live').textContent = t; }, mmss = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }, secs = s => s < 60 ? Math.round(s) + ' s' : mmss(s) + ' min';
const long = s => { s = Math.round(s); const m = Math.floor(s / 60), r = s % 60; return [m ? m + ' min' : '', r || !m ? r + ' s' : ''].filter(Boolean).join(' '); };
const AIM = { 1: 6, 2: 8, 3: 10 }, setAim = (t, l) => (AIM[l] + (t === 'mix' ? 1 : 0)) * 60, QAIM = 18;         // minutes for a puzzle set; seconds for a question once it is solved

/* a stopwatch that stands still while the page is hidden */
function Watch() {
  let t = 0, at = null; const on = () => { if (at === null) at = performance.now(); }, off = () => { if (at !== null) { t += performance.now() - at; at = null; } }, see = () => document.hidden ? off() : on(), read = () => (t + (at === null ? 0 : performance.now() - at)) / 1000;
  document.addEventListener('visibilitychange', see); see(); return { read, lap() { const s = read(); t = 0; if (at !== null) at = performance.now(); return s; }, end() { off(); document.removeEventListener('visibilitychange', see); } };
}
let ticker = null, watch = null, keyFn = null;
const leave = () => { clearInterval(ticker); ticker = null; watch?.end(); watch = null; keyFn = null; busy = false; };
addEventListener('keydown', e => { if (keyFn && !e.ctrlKey && !e.metaKey && !e.altKey && !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) keyFn(e); });

/* ---- choosing questions ---- */
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const recent = () => new Set(P.sets.slice(-20).flatMap(s => s.q.map(x => x[0].split(':').slice(0, 3).join(':'))));
function quantKeys(t, l, n) { // every question type of the level takes a turn, the ones not seen for longest first
  const D = isD(t), z = D ? 'd' : 'q', last = P.sets.slice(-20).flatMap(s => s.q.map(x => x[0].split(':').slice(0, 3).join(':'))), ago = id => last.lastIndexOf(`${z}:${t}:${id}`), ids = shuffle((D ? Q.setNames : Q.names)(t, l)).sort((a, b) => ago(a) - ago(b)), o = [];
  for (let i = 0; o.length < n; i++) { const k = `${z}:${t}:${ids[i % ids.length]}:${rnd()}`; if (D) for (let j = 0; j < 5; j++) o.push(`${k}:${j}`); else o.push(k); } return o.slice(0, n);
}
function englishKeys(t, l, n) { // written questions: no two from the same sentence in a round, the ones not seen for longest first. Gives fewer than n when the stop has no more
  const D = isD(t), z = D ? 'r' : 'e', last = P.sets.slice(-40).flatMap(s => s.q.map(x => x[0].split(':'))).filter(x => x[0] === z && x[1] === t).map(x => x[2]), ago = id => last.lastIndexOf(id), by = {}, o = [];
  shuffle(En.names(t, l)).sort((a, b) => ago(a) - ago(b)).forEach(id => (by[En.base(id)] = by[En.base(id)] || []).push(id)); const old = b => Math.max(...by[b].map(ago)), B = shuffle(Object.keys(by)).sort((a, b) => old(a) - old(b));
  for (let turn = 0; o.length < n && B.some(b => by[b][turn]); turn++) for (const b of B) { const id = by[b][turn]; if (!id || o.length >= n) continue; const k = `${z}:${t}:${id}:${rnd()}`; if (D) for (let j = 0; j < En.size(t); j++) o.push(`${k}:${j}`); else o.push(k); } return o.slice(0, n);
}
function keysFor(t, l, n) {
  if (isE(t)) return englishKeys(t, l, n);
  if (isQ(t)) return quantKeys(t, l, n);
  if (t === 'passage') { const g = {}; CRQ.CR.passage.forEach((x, i) => { if (x.l === l) (g[x.g] = g[x.g] || []).push(i); }); const old = recent(), all = shuffle(Object.values(g)).sort((a, b) => old.has('c:passage:' + a[0]) - old.has('c:passage:' + b[0])); return all.slice(0, Math.ceil(n / 3)).flat().map(i => `c:passage:${i}:${rnd()}`); }
  if (isJ(t)) { const old = recent(); return shuffle(CRQ.CR[t].map((x, i) => i).filter(i => CRQ.CR[t][i].l === l)).sort((a, b) => old.has(`c:${t}:${a}`) - old.has(`c:${t}:${b}`)).slice(0, n).map(i => `c:${t}:${i}:${rnd()}`); }
  if (t === 'machine') { const o = []; let kind = Math.random() < .5; while (o.length < n) { const s = rnd(), z = kind ? 'm' : 'x'; kind = !kind; for (let i = 0; i < 5; i++) o.push(`${z}:${l}:${s}:${i}`); } return o.slice(0, n); }
  const o = []; if (t === 'blood' && l < 3) shuffle(CRQ.POINT.map((x, i) => [x, i]).filter(x => x[0].l === l)).slice(0, n > 5 ? 2 : Math.random() < .3 ? 1 : 0).forEach(x => o.push(`b:${x[1]}:${rnd()}`));
  let two = Math.random() < .5; while (o.length < n) { o.push(`${!E.GEN[t] || (two && E.GEN2[t]) ? 'n' : 'g'}:${t}:${l}:${rnd()}`); two = !two; } return shuffle(o);
}
function pickPz(t, l, not = []) { const a = PZ.filter(p => p.t === t && p.l === l && !not.includes(p.id)), fresh = a.filter(p => !(p.id in P.seen)); return shuffle(fresh.length ? fresh : a)[0]; }

/* ---- question card ---- */
const plain = h => h.replace(/<br>/g, ' ').replace(/<[^>]+>/g, '');
const optHTML = (q, mark) => `<div class="opts">${q.o.map((o, i) => `<button class="opt ${mark ? mark(i) : ''}" data-i="${i}"><i>${'abcde'[i]}</i><span>${o}</span></button>`).join('')}</div>`;
const pzStem = p => `<p>${p.intro}</p><ul>${p.ct.map(c => `<li>${c}</li>`).join('')}</ul>`, stemHTML = q => (q.pz ? pzStem(q.pz) : q.s || '');
const answerPic = q => q.path ? walkSVG(q.path) : q.map ? pointSVG(q.map) : q.tree ? treeSVG(q.tree) : q.pz ? finalText(q.pz) : '';
const whyHTML = (q, i, extra = '') => { const ok = i === q.a; return `<div class="why ${ok ? 'ok' : 'no'}"><h3>${ok ? 'Right' : i === null ? `Skipped. Answer: ${q.o[q.a]}` : `Answer: ${q.o[q.a]}`}</h3>${q.e || ''}${answerPic(q)}${extra}</div>`; };
const optKey = f => e => { if (e.key.length !== 1) return; const k = '12345'.indexOf(e.key), j = 'abcde'.indexOf(e.key.toLowerCase()); if (k >= 0) f(k); else if (j >= 0) f(j); };

/* the question on the page: beside a rough sheet, or beside its passage, or in one column */
const noPaper = t => isJ(t) || isE(t), hasText = t => isE(t) && isD(t);
const layout = (q, stem, rest, gap = 0) => { const ask = `<p class="ask" ${gap ? `style="margin-top:${gap}px"` : ''}>${q.q}</p>`; return hasText(q.t) ? `<div class="rd"><div class="stem">${stem}</div><div>${ask}${rest}</div></div>` : `<div class="${noPaper(q.t) || q.pz ? '' : 'pnp'}"><div>${stem}${ask}</div>${noPaper(q.t) || q.pz ? '' : paperHTML(q.t)}<div>${rest}</div></div>`; };
let textAt = ['', 0];                                       // where the reader was in the passage, kept from one question to the next on the same text
const keepText = q => { const p = $('.rd .psg'), id = q.key.split(':').slice(0, 4).join(':'); if (!p) return; if (textAt[0] === id) p.scrollTop = textAt[1]; else textAt = [id, 0]; const on = $('.bk.on', p); if (on) p.scrollTop = Math.max(0, on.offsetTop - p.clientHeight / 2); p.onscroll = () => { if (p.isConnected) textAt[1] = p.scrollTop; }; };

/* ---- a round of single questions: topic drills, mistakes, your own set ---- */
function round({ t, l, keys, title, kind, quit, again }) {
  leave(); busy = true; watch = Watch(); const got = [], N = keys.length; let i = 0, read = 0, done = true;
  const finish = () => { if (!got.length) return quit(); if (done) read += watch.lap(); const s = cleanSet({ d: Date.now(), k: kind, t, l, q: got, rd: read, of: N }); close(s, again); };
  const next = () => {
    while (i < keys.length && !fromKey(keys[i])) { delete P.mist[keys[i]]; keys.splice(i, 1); } if (i >= keys.length) return finish();
    const q = fromKey(keys[i]), sec = STOPS[q.t].sec, gap = watch.lap(); if (got.length) read += gap; done = false;
    app.innerHTML = `<div class="${lineOf(q.t).c}"><div class="w body"><div class="meta"><span>${title}</span><span>${i + 1} of ${keys.length} · <b id="ck">0:00</b></span></div><div class="bar"><i id="tm" style="width:100%"></i></div>${layout(q, hasText(q.t) ? stemHTML(q) : `<div class="stem">${stemHTML(q)}</div>`, `${optHTML(q)}<div id="fb"></div><div class="acts" id="ac"><button class="btn alt" id="sk">Skip</button><button class="btn alt" id="qt">${got.length ? 'End set and see report' : 'Leave'}</button></div>`)}</div></div>`;
    paper(); scrollTo(0, 0); keepText(q); clearInterval(ticker); const tick = () => { const s = watch.read(), b = $('#tm'); if (b) { b.style.width = Math.max(0, 100 - s / sec * 100) + '%'; $('#ck').textContent = mmss(s); } }; tick(); ticker = setInterval(tick, 200);
    const choose = k => {
      if (done || k >= q.o.length) return; done = true; clearInterval(ticker); const s = watch.lap(), ok = k === q.a; got.push([q.key, s, k]); P.n++; miss(q.key, !ok); save();
      app.querySelectorAll('.opt').forEach((b, j) => { b.disabled = true; if (j === q.a) b.classList.add('right'); else if (j === k) b.classList.add('wrong'); });
      $('#sk').remove(); $('#qt').textContent = 'End set and see report'; if (i + 1 >= keys.length) $('#qt').remove();
      $('#fb').innerHTML = whyHTML(q, k, `<p class="say">${secs(s)}. Target ${sec} s.</p>`) + `<div class="acts"><button class="btn c" id="nq">${i + 1 < keys.length ? 'Next' : 'See report'}</button></div>`; $('#nq').onclick = () => { i++; next(); }; $('#nq').focus({ preventScroll: true }); $('#fb').scrollIntoView({ block: 'nearest' }); say(ok ? 'Right' : (k === null ? 'Skipped. ' : 'Wrong. ') + 'Answer: ' + plain(q.o[q.a]));
    };
    $('.opts').onclick = e => { const b = e.target.closest('.opt'); if (b) choose(+b.dataset.i); }; keyFn = optKey(choose); $('#sk').onclick = () => choose(null); $('#qt').onclick = finish;
  };
  next();
}
function drill(t, l, n) {
  if (isPz(t)) return pzDrill(t, l, pickPz(t, l)); n = n || roundSize(t);
  round({ t, l, keys: keysFor(t, l, n), title: STOPS[t].full + ' · ' + LV[l - 1], kind: 'drill', quit: () => stopPage(t, 'drill'), again: () => drill(t, l, n) });
}
const enSizes = t => { const s = En.S[t] ? [1, 2, 3].map(k => k * En.size(t)) : [5, 10, 20], most = Math.min(...[1, 2, 3].map(l => new Set(En.names(t, l).map(En.base)).size)) * (En.S[t] ? En.size(t) : 1), o = s.filter(n => n <= most); return !En.S[t] && most < 10 ? [5, most] : o; };
const SIZES = t => isE(t) ? enSizes(t) : t === 'passage' ? [6, 12] : isD(t) ? [5, 10, 20] : isJ(t) ? [5, 10] : [10, 20, 30], sizes = {}, roundSize = t => sizes[t] || (isE(t) && !isD(t) && SIZES(t).includes(10) ? 10 : SIZES(t)[0]);

/* ---- puzzle set: arrange first, then five questions, with the clock on whichever tab is open ---- */
function pzDrill(t, l, p) {
  leave(); busy = true; watch = Watch(); const L = lineOf(t), pick = p.qs.map(() => null), T = [0, 0, 0, 0, 0, 0].slice(0, p.qs.length + 1), aim = setAim(t, l); let cur = 0, sure = false;
  app.innerHTML = `<div class="${L.c}"><div class="w body"><div class="stick pzs"><div class="stg" role="tablist" aria-label="Steps of this set"></div><span class="clock" id="ck"></span></div><div class="meta"><span>${STOPS[t].full} · ${LV[l - 1]}</span><span>Aim ${mmss(aim)}</span></div><div class="bar"><i id="tm" style="width:100%"></i></div><div id="qx"></div><div id="bdx"></div><div class="acts" id="pa"></div></div></div>`; scrollTo(0, 0);
  board($('#bdx'), p); const total = () => T.reduce((a, x) => a + x, 0) + watch.read(), tick = () => { const s = total(), c = $('#ck'); if (c) { c.textContent = mmss(s); $('#tm').style.width = Math.max(0, 100 - s / aim * 100) + '%'; } }; tick(); ticker = setInterval(tick, 500);
  const draw = () => {
    $('.stg').innerHTML = ['Arrange', ...p.qs.map((_, i) => 'Q' + (i + 1))].map((n, i) => `<button role="tab" id="sg${i}" data-c="${i}" aria-selected="${i === cur}" class="${i && pick[i - 1] !== null ? 'an' : ''}">${n}</button>`).join('');
    const j = cur - 1, q = p.qs[j]; $('#bdx').classList.toggle('low', !!cur); $('#qx').innerHTML = cur ? `<p class="ask">${cur}. ${q.q}</p>${optHTML(q, i => i === pick[j] ? 'sel' : '')}` : '';
    const left = pick.filter(x => x === null).length; $('#pa').innerHTML = `${cur < p.qs.length ? `<button class="btn c" id="go">${cur ? 'Next question' : 'Go to the questions'}</button>` : ''}${cur ? `<button class="btn ${cur === p.qs.length ? 'c' : 'alt'}" id="sb">${sure && left ? `${left} not answered. Finish anyway?` : 'Finish and see report'}</button>` : ''}<button class="btn alt" id="qt">Leave</button>`; const act = $('#pa'); (cur ? $('#qx') : $('#bdx')).after(act);
    const g = $('#go'); if (g) g.onclick = () => to(cur + 1); const s = $('#sb'); if (s) s.onclick = () => { if (left && !sure) { sure = true; draw(); $('#sb').focus({ preventScroll: true }); } else done(); }; $('#qt').onclick = () => stopPage(t, 'drill');
  };
  const to = c => { T[cur] += watch.lap(); cur = c; sure = false; draw(); scrollTo(0, 0); }, choose = i => { if (!cur) return; pick[cur - 1] = i; sure = false; draw(); };
  $('.stg').onclick = e => { const b = e.target.closest('[data-c]'); if (b) { to(+b.dataset.c); $('#sg' + cur).focus({ preventScroll: true }); } }; $('#qx').onclick = e => { const b = e.target.closest('.opt'); if (b) choose(+b.dataset.i); }; keyFn = optKey(choose); draw();
  const done = () => { T[cur] += watch.lap(); let r = 0; p.qs.forEach((q, j) => { const ok = pick[j] === q.a; r += ok; miss(`p:${p.id}:${j}`, !ok); }); P.n += p.qs.length; P.seen[p.id] = Math.max(P.seen[p.id] || 0, r); close(cleanSet({ d: Date.now(), k: 'pz', t, l, arr: T[0], q: p.qs.map((_, j) => [`p:${p.id}:${j}`, T[j + 1], pick[j]]) }), () => drill(t, l)); };
}

/* ---- the end of every set: store it, then show the report ---- */
const right = s => s.q.filter(x => fromKey(x[0])?.a === x[2]).length;
function close(s, again) {
  leave(); if (s.t && s.l && !s.of && right(s) / s.q.length >= .8) { const a = P.lv[s.t] || [0, 0, 0]; a[s.l - 1] = 1; P.lv[s.t] = a; }
  while (P.sets.some(x => x.d === s.d)) s.d++; P.sets.push(s); P.sets = P.sets.slice(-MAXSETS); save(); keepStorage(); fresh = { d: s.d, again }; nav('report-' + s.d);
}
let fresh = null;                                            // the set that has just ended, with a way to start another like it
const setName = s => s.k === 'mock' ? EXAM[s.x].name + ' mock' : s.k === 'mist' ? 'Mistakes redone' : s.k === 'mix' ? 'Your own set' : STOPS[s.t].full;
const target = (q, s) => q.pz ? (s.k === 'pz' ? QAIM : 0) : STOPS[q.t].sec;
function report(d) {
  const s = P.sets.find(x => x.d === d); if (!s) return nav('reports'); const Q = s.q.map(x => fromKey(x[0])), rows = s.q.map(([k, sec, pick], i) => ({ q: Q[i], sec, pick, i, ok: Q[i] && pick === Q[i].a })).filter(x => x.q), n = rows.length; if (!n) return nav('reports');
  const r = rows.filter(x => x.ok).length, blank = rows.filter(x => x.pick === null).length, w = n - r - blank, qt = rows.reduce((a, x) => a + x.sec, 0), tot = qt + (s.arr || 0), mock = s.k === 'mock', X = EXAM[s.x], pass = s.t && s.l && !s.of && r / n >= .8, L = s.t ? lineOf(s.t) : null, now = fresh?.d === d;
  const goal = rows.reduce((a, x) => a + target(x.q, s), 0), p = s.k === 'pz' ? rows[0].q.pz : null, slow = rows.slice().sort((a, b) => b.sec - a.sec)[0], mx = Math.max(...rows.map(x => Math.max(x.sec, target(x.q, s))), s.arr || 0, s.arr ? setAim(s.t, s.l) - QAIM * n : 0, 1), lost = rows.filter(x => !x.ok && x.pick !== null).reduce((a, x) => a + x.sec, 0), mixed = !s.t, marks = mock ? r - w * X.neg : 0;
  const head = mock ? `${X.name} mock: your score` : s.of ? 'Set ended early' : !s.t ? setName(s) : pass ? (s.l === 2 ? STOPS[s.t].full + ': cleared' : LV[s.l - 1] + ' cleared') : 'Not yet', sub = s.t ? `${STOPS[s.t].full} · ${LV[s.l - 1]}` : '';
  const row = (lab, sec, aim, cls, res) => `<span class="no">${lab}</span><span class="rs ${cls}">${res}</span><span class="tk"><i style="width:${sec / mx * 100}%" class="${aim && sec > aim ? 'over' : ''}"></i>${aim ? `<u style="left:${aim / mx * 100}%"></u>` : ''}</span><span class="tv">${secs(sec)}</span>`;
  const by = {}; if (mixed) rows.forEach(x => { const b = by[x.q.t] = by[x.q.t] || { r: 0, n: 0, s: 0 }; b.n++; b.r += x.ok; b.s += x.sec; }); const ts = ORDER.filter(t => by[t]), way = s.t ? orderOf(secOf(s.t)) : ORDER, weak = ts.filter(t => by[t].r < by[t].n).sort((a, b) => by[a].r / by[a].n - by[b].r / by[b].n).slice(0, 3), i = s.t ? way.indexOf(s.t) : 0, nx = way.slice(i + 1).concat(way.slice(0, i)).find(x => !cleared(x));
  app.innerHTML = `<div class="${L ? L.c : ''}"><div class="top" ${L ? '' : 'style="--c:var(--ink);--ct:var(--bg)"'}><div class="w">${now ? '' : '<button id="bk">← Reports</button>'}<h1>${head}</h1>${sub ? `<p>${sub}</p>` : ''}</div></div><div class="w body">
  <div class="sum"><div><b>${mock ? marks.toFixed(1).replace('-', '−') : r}<span>/${mock ? X.n : n}</span></b><span>${mock ? `${r} right, ${w} wrong, ${blank} blank` : blank ? `right, ${blank} skipped` : 'right'}</span></div><div><b>${mmss(tot)}</b><span>total time</span></div><div><b>${secs(tot / n).replace(' min', '')}</b><span>${p ? `a question. Aim for the set: ${mmss(setAim(s.t, s.l))}` : goal && !mock ? `a question. Target: ${Math.round(goal / n)} s` : 'a question'}</span></div></div>
  ${mock ? `<p class="say">Wrong answers cost ${(w * X.neg).toFixed(1)} marks and ${long(lost)}.</p>` : !pass && s.t && !s.of ? '<p class="say">80% clears the level. Misses are saved in your mistakes list.</p>' : s.of ? `<p class="say">You did ${n} of ${s.of}. A level is cleared only by a full round.</p>` : ''}
  <h2>Time for each question</h2><p class="say">${goal ? 'The small mark is the target. ' : ''}Open a row to see the question again.</p><div class="tq ${p ? 'pzr' : mixed ? 'mx' : ''}">${s.arr ? `<div class="ro">${row('Arranging', s.arr, setAim(s.t, s.l) - QAIM * n, '', '')}</div>` : ''}${rows.map(x => `<details data-r="${x.i}"><summary aria-label="Question ${x.i + 1}${mixed ? ', ' + STOPS[x.q.t].n : ''}: ${x.ok ? 'right' : x.pick === null ? (mock ? 'blank' : 'skipped') : 'wrong'}, ${secs(x.sec)}">${row(x.i + 1 + (mixed ? ` <small>${STOPS[x.q.t].n}</small>` : ''), x.sec, target(x.q, s), x.ok ? 'ok' : 'no', x.ok ? '✓' : x.pick === null ? '–' : '✗')}</summary><div class="dt"></div></details>`).join('')}</div>
  <p class="say">Slowest: question ${slow.i + 1}, ${long(slow.sec)}.${s.rd >= 1 ? ` Reading the answers took ${long(s.rd)} more. It is not in the total.` : ''}${rows.some(x => x.q.pz) && mock ? ' In a puzzle, the time for arranging counts on the question that was open.' : ''}${rows.some(x => isD(x.q.t) && !isE(x.q.t)) ? ' In a data set, the first question carries the time for reading the data.' : ''}${rows.some(x => hasText(x.q.t)) ? ' On a passage, the first question carries the time for reading it.' : ''}</p>
  ${mixed && ts.length > 1 ? `<h2>By topic</h2><div class="res">${ts.map(t => `<span>${STOPS[t].n}</span><div class="bar ${lineOf(t).c}"><i style="width:${by[t].r / by[t].n * 100}%"></i></div><b>${by[t].r}/${by[t].n}</b><em>${mmss(by[t].s)}</em>`).join('')}</div>` : ''}${mixed && weak.length ? `<h2>Fix these first</h2><div class="acts">${weak.map(t => `<button class="btn c ${lineOf(t).c}" data-t="${t}">${STOPS[t].n}</button>`).join('')}</div>` : ''}
  <p class="say">On the site today: ${hm(spent())}${goalNow() ? ` of ${hm(goalNow() * 60)}` : ''}. <a href="#time">Your time</a></p>
  <div class="acts end">${pass && s.l < 3 ? `<button class="btn c" id="up">Go to ${LV[s.l]}</button>` : ''}${now && fresh.again || s.t ? `<button class="btn ${pass ? 'alt' : 'c'}" id="ag">${p ? 'Another set' : 'New round'}</button>` : ''}${pass && s.l > 1 && nx ? `<button class="btn" id="ns">Next stop: ${STOPS[nx].n}</button>` : ''}${s.t && !pass ? '<button class="btn alt" id="ru">Concepts</button>' : ''}<button class="btn alt" id="mp">Map</button></div>
  ${p ? `<h2>Watch it solved</h2><p class="say" style="margin-bottom:12px">${finalText(p).startsWith('<p>') ? plain(finalText(p)) + ' ' : ''}Same puzzle, best clue order.</p><div id="sol"></div>` : ''}</div></div>`;
  app.querySelectorAll('.tq details').forEach(e => e.ontoggle = () => { const x = rows.find(z => z.i === +e.dataset.r), b = $('.dt', e); if (!e.open || b.innerHTML) return; b.innerHTML = `${p ? '' : `<div class="stem">${stemHTML(x.q)}</div>`}<p class="ask">${x.q.q}</p>${optHTML(x.q, j => j === x.q.a ? 'right' : j === x.pick ? 'wrong' : '').replace(/<button/g, '<button disabled')}${whyHTML(x.q, x.pick)}`; });
  if (p) board($('#sol'), p, { help: true }); const on = (z, f) => { const b = $(z); if (b) b.onclick = f; };
  on('#bk', () => nav('reports')); on('#up', () => drill(s.t, s.l + 1)); on('#ag', () => now && fresh.again ? fresh.again() : drill(s.t, s.l)); on('#ns', () => nav(nx)); on('#ru', () => { want = 'learn'; nav(s.t); }); on('#mp', () => nav(X ? X.sec : s.t ? secOf(s.t) : secNow())); app.querySelectorAll('[data-t]').forEach(b => b.onclick = () => nav(b.dataset.t));
}

/* ---- full mock tests ---- */
const BP = { A: { pz: 4, machine: 5, cr: 7, ds: 3, dir: 3, ineq: 3, syll: 3, word: 2, code: 2, blood: 1, rank: 1, series: 0 }, B: { pz: 5, machine: 5, cr: 10, ds: 4, dir: 4, ineq: 3, syll: 3, word: 2, series: 1, blood: 1, code: 1, rank: 1 } };
const QBP = { QA: { di: 4, approx: 5, numser: 5, quad: 4, qcomp: 3, qds: 3, stats: 2, rest: 8 }, QB: { di: 3, approx: 4, numser: 4, quad: 0, qcomp: 2, qds: 0, stats: 0, rest: 5 } };
function quantMock(x) { // short questions first, then arithmetic from different stops, then the data sets
  const b = QBP[x], k = [], half = (t, n) => k.push(...quantKeys(t, 2, Math.ceil(n / 2)), ...quantKeys(t, 3, Math.floor(n / 2))), rest = orderOf('quant').filter(t => !isD(t) && !(t in b));
  for (const t of ['approx', 'numser', 'quad', 'qcomp']) half(t, b[t]); shuffle(rest).slice(0, b.rest).forEach((t, i) => k.push(...quantKeys(t, 2 + i % 2, 1))); half('qds', b.qds); half('stats', b.stats);
  shuffle(Object.keys(Q.S)).slice(0, b.di).forEach((t, i) => k.push(...quantKeys(t, 2 + i % 2, 5))); return k;
}
const EBP = { EA: { long: 1, errors: 3, phrases: 2, word: 2, wordswap: 2, doublefill: 2, order: 2, join: 1, vocabulary: 1 }, EB: { long: 1, short: 1, cloze: 0, errors: 5, phrases: 1, word: 3, wordswap: 4, doublefill: 3, order: 4, join: 1 } };
function englishMock(x) { // the short questions first, then the passages. In Grade A a cloze sometimes stands in for the word swaps, the double blanks and the link
  const b = { ...EBP[x] }, k = [], lv = () => Math.random() < .5 ? 2 : 3, get = (ts, n) => { ts = shuffle(ts); for (let i = 0; i < n; i++) { const t = ts[i % ts.length], old = k.map(y => y.split(':')).filter(y => y[1] === t).map(y => En.base(y[2])), y = [...englishKeys(t, 2 + i % 2, 60), ...englishKeys(t, 3 - i % 2, 60)].find(y => !old.includes(En.base(y.split(':')[2]))); k.push(y); } };
  if (x === 'EA' && Math.random() < .4) { b.cloze = 1; b.wordswap = b.doublefill = b.join = 0; }
  const extra = ['agreement', 'tenses', 'articles', 'prepositions', 'pronouns']; get(['errors'], Math.ceil(b.errors / 2)); get(extra, Math.floor(b.errors / 2)); get(['phrases'], b.phrases); get(['idioms', 'phrasal'], b.word); get(['vocabulary', 'lookalikes', 'usage'], b.vocabulary || 0); get(['wordswap'], b.wordswap); get(['doublefill'], b.doublefill); get(['starters', 'connectors'], b.join); get(['reorder', 'parajumble'], b.order);
  if (b.cloze) k.push(...englishKeys('cloze', lv(), 5)); if (b.short) k.push(...englishKeys('shortread', lv(), 4)); k.push(...englishKeys('longread', lv(), 5)); return k;
}
function mockKeys(x) {
  if (QBP[x]) return quantMock(x); if (EBP[x]) return englishMock(x);
  const b = BP[x], k = [], used = [], lv = () => Math.random() < .5 ? 2 : 3;
  for (const t of ['ineq', 'syll', 'dir', 'blood', 'rank', 'code', 'series', 'word', 'ds']) { const h = Math.ceil(b[t] / 2); k.push(...keysFor(t, 2, h), ...keysFor(t, 3, b[t] - h)); }
  k.push(...keysFor('machine', lv(), 5), ...keysFor('passage', lv(), 3)); const kinds = shuffle(['assume', 'argue', 'infer', 'action', 'argue', 'infer', 'assume']), seen = new Set(); for (let i = 0; seen.size < b.cr - 3; i++) { const q = keysFor(kinds[i % 7], lv(), 1)[0], id = q.split(':').slice(0, 3).join(':'); if (!seen.has(id)) { seen.add(id); k.push(q); } }
  const ts = shuffle(LINES[2].stops); for (let i = 0; i < b.pz; i++) { const p = pickPz(ts[i % ts.length], i % 2 ? 3 : 2, used); used.push(p.id); k.push(...p.qs.slice(0, 5).map((_, j) => `p:${p.id}:${j}`)); } return k;
}
function newMock(x) { const k = mockKeys(x); M = { x, k, a: k.map(() => null), f: [], i: 0, left: EXAM[x].min * 60, sp: k.map(() => 0), bd: {} }; saveM(); runMock(); }
function runMock() {
  leave(); busy = true; const X = EXAM[M.x]; let last = Date.now(), pal = false, ask = false;
  const draw = () => {
    const q = fromKey(M.k[M.i]), pz = q.pz, pp = !pz && !noPaper(q.t);
    app.innerHTML = `<div class="w body ${lineOf(q.t).c}"><div class="stick"><span><b>${M.i + 1}</b> of ${X.n}</span><span class="clock" id="ck">${mmss(M.left)}</span><button class="btn alt" id="pl" aria-expanded="${pal}">${pal ? 'Hide list' : 'All questions'}</button></div>${pal ? `<div class="pal">${M.k.map((k, i) => `<button data-n="${i}" class="${M.a[i] !== null ? 'an' : ''} ${M.f.includes(i) ? 'mk' : ''}" aria-current="${i === M.i}">${i + 1}</button>`).join('')}</div><p class="say" style="margin-block:8px 16px">Dark: answered. Gold ring: marked.</p>` : ''}${layout(q, pz ? '<div id="bdx"></div>' : hasText(q.t) ? stemHTML(q) : `<div class="stem">${stemHTML(q)}</div>`, optHTML(q, i => M.a[M.i] === i ? 'sel' : ''), pz ? 22 : 0)}<div class="acts"><button class="btn alt" id="pv" ${M.i ? '' : 'disabled'}>Back</button><button class="btn" id="nx" ${M.i < X.n - 1 ? '' : 'disabled'}>Next</button><button class="btn alt" id="mk">${M.f.includes(M.i) ? 'Unmark' : 'Mark for later'}</button><button class="btn alt" id="cl">Clear answer</button><button class="btn alt" id="sb">${ask ? `Submit with ${M.a.filter(a => a === null).length} blank?` : 'Submit'}</button></div></div>`;
    if (pz) board($('#bdx'), pz, { mock: true, S: { ...(M.bd[pz.id] || {}) }, on: S => { M.bd[pz.id] = { ...S }; saveM(); } });
    keepText(q); if (pp) paper((M.nt || {})[M.i], v => { (M.nt = M.nt || {})[M.i] = v; saveM(); });
    const go = i => { M.i = i; ask = false; saveM(); draw(); if (!(pz && fromKey(M.k[i]).pz === pz)) scrollTo(0, 0); };
    $('.opts').onclick = e => { const b = e.target.closest('.opt'); if (!b) return; M.a[M.i] = +b.dataset.i; saveM(); app.querySelectorAll('.opt').forEach((x, i) => x.classList.toggle('sel', i === M.a[M.i])); };
    $('#pl').onclick = () => { pal = !pal; draw(); }; const pb = $('.pal'); if (pb) pb.onclick = e => { const b = e.target.closest('[data-n]'); if (b) go(+b.dataset.n); };
    $('#pv').onclick = () => go(M.i - 1); $('#nx').onclick = () => go(M.i + 1); $('#mk').onclick = () => { M.f = M.f.includes(M.i) ? M.f.filter(x => x !== M.i) : [...M.f, M.i]; saveM(); draw(); }; $('#cl').onclick = () => { M.a[M.i] = null; saveM(); draw(); }; $('#sb').onclick = () => { if (!ask) { ask = true; $('#sb').textContent = `Submit with ${M.a.filter(a => a === null).length} blank?`; } else finishMock(); };
  };
  draw(); let c = 0; ticker = setInterval(() => { const d = (Date.now() - last) / 1000; last = Date.now(); M.left -= d; M.sp[M.i] += d; const k = $('#ck'); if (k) k.textContent = mmss(M.left); if (++c % 10 === 0) saveM(); if (M.left <= 0) finishMock(); }, 500);
}
function finishMock() {
  const m = M, X = EXAM[m.x], Q = m.k.map(fromKey); let r = 0, w = 0; Q.forEach((q, i) => { const ok = m.a[i] === q.a; if (ok) r++; else if (m.a[i] !== null) w++; miss(q.key, !ok); if (q.pz) P.seen[q.pz.id] = P.seen[q.pz.id] || 0; });
  const d = Date.now(); P.mocks.push({ d, x: m.x, s: Math.round((r - w * X.neg) * 100) / 100, r, w }); P.n += r + w; M = null; saveM(); close(cleanSet({ d, k: 'mock', x: m.x, q: m.k.map((k, i) => [k, m.sp[i], m.a[i]]) }), null);
}
