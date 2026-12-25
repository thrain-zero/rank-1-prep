/* Pages and navigation. Each page has a plain #name, so it can be bookmarked. The map is the start page. */
let view = 'home', want = null;                              // want: the tab to open on the next stop page
const nav = h => { if (location.hash.slice(1) === h) route(); else location.hash = h; };
const EXAMDAY = new Date(2027, 1, 6), daysLeft = () => Math.round((EXAMDAY - new Date(new Date().setHours(0, 0, 0, 0))) / 864e5), dm = d => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
const NAV = [['', 'Map'], ['build', 'Build a set'], ['mock', 'Tests'], ['mistakes', 'Mistakes'], ['reports', 'Reports'], ['progress', 'Progress']];
const bar = on => `<nav class="site" aria-label="Site"><div class="w"><div class="bt"><a class="br" href="../">Rank 1 prep</a>${timeLink(on === 'time')}</div><div>${NAV.map(([h, n]) => `<a href="#${h}" ${h === on ? 'aria-current="page"' : ''}>${n}</a>`).join('')}</div></div></nav>`;
const plainTop = (h, sub = '') => `<div class="top" style="--c:var(--ink);--ct:var(--bg)"><div class="w"><h1>${h}</h1>${sub ? `<p>${sub}</p>` : ''}</div></div>`;
function route(keep) {
  leave(); const h = location.hash.slice(1), y = scrollY, rep = h.match(/^report-(\d+)$/), pages = { mock: mockHome, mistakes, reports, build, time: timePage, progress: progressPage }; view = h || 'home';
  if (Object.hasOwn(STOPS, h)) stopPage(h, keep === true ? tabNow : want || 'learn'); else if (rep) report(+rep[1]); else if (Object.hasOwn(pages, h)) pages[h](); else { view = 'home'; home(); } want = null; scrollTo(0, keep === true ? y : 0);
}
addEventListener('hashchange', () => route());

/* ---- the metro map: one row for each line, joined into one long line ---- */
function mapSVG(W) {
  const wide = W > 640, rh = wide ? 96 : 112, x0 = wide ? 28 : 34, x1 = W - x0; let s = '', d = '';
  LINES.forEach((L, r) => {
    const y = 58 + r * rh, n = L.stops.length, rev = r % 2, xs = L.stops.map((_, i) => { const f = i / (n - 1); return x0 + (rev ? 1 - f : f) * (x1 - x0); }), col = `var(--${L.c})`, side = rev ? x0 : x1, nx = r < LINES.length - 1 ? `var(--${LINES[r + 1].c})` : 'var(--ink)';
    d = `<path d="M${side} ${y}h8q14 0 14 14v${rh - 28}q0 14 -14 14h-8" transform="${rev ? `translate(${2 * side} 0) scale(-1 1)` : ''}" fill="none" stroke="${nx}" stroke-width="11"/>` + d + `<line x1="${xs[0]}" y1="${y}" x2="${xs[n - 1]}" y2="${y}" stroke="${col}" stroke-width="11"/>`;
    s += `<text class="ln2" x="${rev ? x1 : x0}" y="${y - 28}" text-anchor="${rev ? 'end' : 'start'}" dx="${rev ? 14 : -14}">${L.name}</text>`;
    L.stops.forEach((t, i) => { const left = xs[i] === x0, a = i === n - 1 || (wide && i === 0) ? (left ? 'start' : 'end') : 'middle', lx = xs[i] + (a === 'start' ? -12 : a === 'end' ? 12 : 0), c = cleared(t), g = gold(t), low = !wide && n > 4 && i % 2 ? 18 : 0, hw = Math.min(wide ? 50 : 36, (x1 - x0) / (n - 1) / 2); s += `<a href="#${t}" aria-label="${STOPS[t].full}${g ? ', rank level cleared' : c ? ', cleared' : ''}"><rect class="hit" x="${xs[i] - hw}" y="${y - 21}" width="${2 * hw}" height="${58 + low}" rx="8" fill="transparent"/><circle cx="${xs[i]}" cy="${y}" r="13" fill="${c ? col : 'var(--bg)'}" stroke="var(--ink)" stroke-width="4"/>${g ? `<circle cx="${xs[i]}" cy="${y}" r="5" fill="var(--bg)"/>` : ''}<text x="${lx}" y="${y + 33 + low}" text-anchor="${a}" ${wide ? '' : 'style="font-size:13px"'}>${STOPS[t].n}</text></a>`; });
  });
  const y = 58 + LINES.length * rh, mx = wide ? x0 + 150 : W / 2;
  s += `<line x1="${x0 - 2}" y1="${y}" x2="${mx}" y2="${y}" stroke="var(--ink)" stroke-width="11"/><a href="#mock" aria-label="Tests with GATE marking"><rect class="hit" x="${mx - 105}" y="${y - 27}" width="210" height="54" rx="27" fill="var(--ink)"/><text x="${mx}" y="${y + 6}" text-anchor="middle" style="fill:var(--bg);font-weight:900;font-size:18px">Tests</text></a>`;
  return `<svg class="map" id="map" viewBox="0 0 ${W} ${y + 40}" height="${y + 40}" role="group" aria-label="Map of the topics">${d}${s}</svg>`;
}

/* ---- home: the map is the menu ---- */
const nextStop = () => ORDER.find(t => !cleared(t)), count = () => ORDER.filter(cleared).length;
const contBand = () => { const nx = nextStop(), L = nx ? lineOf(nx) : null; return `<div class="next ${L ? L.c : ''}" ${L ? '' : 'style="--c:var(--ink);--ct:var(--bg)"'}><div class="w"><div><h2>${M ? EXAM[M.x].name + ' in progress' : nx ? (count() ? 'Next stop: ' : 'First stop: ') + STOPS[nx].full : 'Every stop is cleared'}</h2><p>${M ? mmss(M.left) + ' left on the clock' : nx ? L.name + ' line' : 'Take tests and redo your mistakes.'}</p></div><button class="btn" id="go">${M ? 'Resume' : nx ? (count() ? 'Continue' : 'Start here') : 'Take a test'}</button></div></div>`; };
const onCont = () => { $('#go').onclick = () => M ? runMock() : nav(nextStop() || 'mock'); };
const setRow = s => { const n = s.q.length, tot = s.q.reduce((a, x) => a + x[1], 0), m = s.k === 'mock' ? P.mocks.find(x => x.d === s.d) : null, c = s.t ? lineOf(s.t).c : ''; return `<a class="sr ${c}" href="#report-${s.d}"><i></i><span><b>${setName(s)}</b><small>${s.t ? LV[s.l - 1] + ', ' : ''}${dm(s.d)}</small></span><span><b>${right(s)}/${n}</b><small>right</small></span><span><b>${mmss(tot)}</b><small>total</small></span><span><b>${m ? pts(m.s) : secs(tot / n).replace(' min', '')}</b><small>${m ? 'marks' : 'each'}</small></span></a>`; };
const fileAge = () => { const f = local.get('rl1f'); return f && +f.d ? { d: +f.d, more: P.n - (+f.n || 0) } : null; };
const keepNote = () => { const f = fileAge(); return file.handle && file.ok ? 'Your progress file is updated after every set.' : f ? `Saved in this browser. Last progress file: ${dm(f.d)}${f.more > 0 ? `, ${f.more} questions ago` : ''}.` : 'Saved in this browser. Clearing cookies and site data would erase it, so keep a progress file too.'; };
const LATER = ['Engineering mathematics', 'Digital logic', 'Computer organisation', 'Theory of computation', 'Compilers', 'Operating systems', 'Databases', 'Computer networks', 'General aptitude'];
function home() {
  const d = daysLeft(), last = P.sets.slice(-3).reverse(), done = count(), om = openMistakes().length, D = i => dm(new Date().setHours(12) + i * 864e5), a = Math.round(d * .55), b = Math.round(d * .8), kinds = ORDER.reduce((n, t) => n + K.TIER[t].flat().length, 0), wr = ORDER.reduce((n, t) => n + WRITTEN[t].length, 0);
  const phases = d >= 10 ? [['red', `${D(0)} to ${D(a)}`, 'Learn', `Clear the ${ORDER.length} stops at GATE level, in the order of the map. That is about ${Math.max(1, Math.ceil((ORDER.length - done) / Math.max(1, a)))} a day.`], ['gold', `${D(a + 1)} to ${D(b)}`, 'Rank level', 'Go back to every stop for the two-mark questions. Redo your mistakes on the same day.'], ['blue', `${D(b + 1)} to ${D(d - 2)}`, 'Tests', 'One test here every second day. Read the time report after each one.'], ['', D(d - 1), 'Rest', 'Read the rules cards once. No new questions.']] : null;
  app.innerHTML = `${bar('')}<div class="w hero"><div><h1>GATE CSE</h1><p>C programming, data structures and algorithms, from zero to rank level.</p></div><p class="cd"><b>${d > 0 ? d : d === 0 ? 'Today' : 'Done'}</b><span>${d > 0 ? (d === 1 ? 'day' : 'days') + ' to the first CS paper on 6 February 2027' : 'CS papers: 6 and 7 February 2027'}</span></p></div>
  ${homeTime()}${contBand()}
  <div class="w head"><h2>The map</h2><p class="say">${ORDER.length} stops in one line, then the tests. The Foundations line needs no computer science at all. Each stop says what to know before it. It fills in when you score 80% at GATE level.</p></div><div class="w" id="mapw"></div>
  <div class="w stats"><div><b>${done}<span> of ${ORDER.length}</span></b><span>stops cleared</span></div><div><b>${om}</b><span>mistakes to redo</span>${om ? '<br><a href="#mistakes">Redo them</a>' : ''}</div><div><b>${P.n}</b><span>questions done</span></div></div>
  <div class="band"><div class="w"><h2>Six lines, in this order</h2><ol class="sit" style="--k:3">${LINES.map(L => `<li class="${L.c}"><b>${L.name}</b>${L.sub} ${L.stops.length} stops.</li>`).join('')}</ol></div></div>
  ${phases ? `<div class="w secs"><h2>From today to the exam</h2><p class="say">For this section. The other subjects of the paper need their own hours each day.</p><ol class="sit">${phases.map(([c, w, t, x]) => `<li class="${c}"><small>${w}</small><b>${t}</b>${x}</li>`).join('')}</ol></div>` : ''}
  <div class="band"><div class="w exam" style="padding-block:0"><div><h2>The exam</h2><dl><dt>CS papers</dt><dd>6 Feb morning and afternoon, 7 Feb morning. You sit one of them</dd><dt>Length</dt><dd>3 hours, 65 questions, 100 marks</dd><dt>General aptitude</dt><dd>15 of the 100 marks</dd><dt>Result</dt><dd>19 March 2027</dd></dl></div>
  <div><h2>Three kinds of question</h2><ul><li><b>MCQ</b>, one right option. A wrong answer costs ⅓ of a mark, or ⅔ in a two-mark question.</li><li><b>MSQ</b>, one or more right options. You need exactly the right set. Nothing is lost for a wrong answer.</li><li><b>NAT</b>, you type a number. Nothing is lost for a wrong answer.</li></ul><p class="say">So never leave an MSQ or a NAT empty. All three kinds are used in the drills here.</p></div>
  <div><h2>The other subjects</h2><p class="say">Not built yet:</p><ul class="subs">${LATER.map(x => `<li>${x}</li>`).join('')}</ul></div></div>
  <div class="w"><p class="say" style="margin-top:24px">Sources, checked on 25 December 2026: <a href="https://gate2027.iitm.ac.in/examination_schedule">GATE 2027 schedule</a>, which IIT Madras calls tentative, and the <a href="https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/CS_GATE2027_Syllabus.pdf">official CS syllabus</a>. Confirm the day on the admit card. The questions here are made for this site: ${kinds} kinds with new numbers every time, and ${wr} written ones. They are not past papers.</p></div></div>
  <div class="w two"><section><h2>Latest reports</h2>${last.length ? `<div class="srs">${last.map(setRow).join('')}</div><p><a href="#reports">All reports</a></p>` : '<p class="say">After each set you get your score, the total time and the time for every question. They collect here.</p>'}</section><section><h2>Your progress</h2><p class="say">${keepNote()}</p><p><a href="#progress">${P.n ? 'Save a progress file' : 'Restore progress from a file'}</a></p></section></div>`;
  const mw = $('#mapw'), draw = () => { const W = Math.round(mw.clientWidth - parseFloat(getComputedStyle(mw).paddingLeft) * 2); if (W > 0 && W !== draw.w) { draw.w = W; mw.innerHTML = mapSVG(W); } }; draw(); const mapRO = new ResizeObserver(() => mw.isConnected ? draw() : mapRO.disconnect()); mapRO.observe(mw); onCont(); onHomeTime();
}

/* ---- one stop ---- */
let tabNow = 'learn';
const needHTML = t => STOPS[t].need.length ? `<div class="need"><span>Know these first:</span>${STOPS[t].need.map(x => `<a href="#${x}">${STOPS[x].n}${cleared(x) ? '&nbsp;<span class="ok" aria-label="cleared">✓</span>' : ''}</a>`).join('')}</div>` : '<div class="need"><span>Nothing is needed before this stop. It starts from zero.</span></div>';
const notesHTML = t => { const N = NOTES[t], ul = (a, tag = 'ul') => `<${tag}>${a.map(x => `<li>${x}</li>`).join('')}</${tag}>`; return `${needHTML(t)}<section class="zero"><h2>From zero</h2>${N.idea}</section><div class="nt g"><section class="wd"><h2>Words you need</h2><dl>${N.words.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section><section><h2>What they ask</h2>${ul(N.ask)}</section><section><h2>How to work</h2>${ul(N.how, 'ol')}</section><section><h2>Traps</h2>${ul(N.trap)}</section><section class="egx"><h2>Worked example</h2><p><b>${N.ex[0]}</b></p><p>${N.ex[1]}</p></section><section class="egx"><h2>Save time</h2><p>${N.tip}</p></section></div>`; };
/* every kind of question of a stop, each opened as a solved example with new numbers */
function types(pane, t) {
  const bx = document.createElement('section'), Qs = {}; bx.className = 'ty'; const squeeze = h => plain(h).replace(/\s+/g, ' ').trim(), body = q => squeeze(q.s.replace(/#include[^]*?main\(void\) \{/, '')).replace(/ return 0; \}$/, ''), cut = (x, n) => x.length > n ? x.slice(0, n).replace(/\s\S*$/, '') + ' …' : x;
  const name = q => /^What does this program print/.test(q.q) ? `What does it print? <code>${K.esc(cut(body(q), 110))}</code>` : K.esc(squeeze(q.q));
  bx.innerHTML = `<h2>Every kind of question, solved</h2><p class="say">${K.TIER[t].flat().length} kinds, with new numbers each time you come here. Try one yourself before you open it.</p>${[1, 2, 3].map(l => `<h3>${LV[l - 1]}</h3><div class="tq">${K.TIER[t][l - 1].map((_, v) => { const id = `g:${t}:${l}:${v}:${rnd()}`, q = Qs[id] = fromKey(id); return `<details data-id="${id}"><summary><span>${name(q)}</span></summary><div class="dt"></div></details>`; }).join('')}</div>`).join('')}`;
  bx.querySelectorAll('details').forEach(e => e.ontoggle = () => { const b = $('.dt', e), q = Qs[e.dataset.id]; if (e.open && !b.innerHTML) b.innerHTML = `${q.s ? `<div class="stem">${q.s}</div>` : ''}<p class="ask">${q.q}</p>${q.k === 'nat' ? '' : optHTML(q, i => (q.k === 'msq' ? q.a.includes(i) : i === q.a) ? 'right' : '', true)}<div class="why ok"><h3>Answer: ${solution(q)}</h3>${q.e}</div>`; }); pane.append(bx);
}
function stopPage(t, tab) {
  leave(); view = t; const S = STOPS[t], L = lineOf(t); tab = tab || 'learn'; tabNow = tab; const T = [['learn', 'Learn'], ['play', 'Play'], ['rules', 'Rules'], ['drill', 'Drill']];
  app.innerHTML = `<div class="${L.c}"><div class="top"><div class="w"><button id="bk">← Map</button><h1>${S.full}</h1></div></div><div class="w body"><div class="tabs" role="tablist">${T.map(([k, n]) => `<button role="tab" id="tb-${k}" aria-selected="${k === tab}" data-k="${k}">${n}</button>`).join('')}</div><div id="pane"></div></div></div>`;
  $('#bk').onclick = () => nav(''); $('.tabs').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { stopPage(t, b.dataset.k); $('#tb-' + b.dataset.k).focus(); } };
  const pane = $('#pane'), to = k => { stopPage(t, k); scrollTo(0, 0); }, then = (n, k) => { pane.insertAdjacentHTML('beforeend', `<div class="acts"><button class="btn c" id="nx">${n}</button></div>`); $('#nx').onclick = () => to(k); };
  if (tab === 'learn') { pane.innerHTML = notesHTML(t); then('Next: play with it', 'play'); types(pane, t); }
  if (tab === 'play') { pane.innerHTML = `<p>${S.play}</p><div class="toy" id="toy"></div>`; TOY[t]($('#toy')); then('Next: rules', 'rules'); }
  if (tab === 'rules') {
    pane.innerHTML = `<div class="rules" id="rl" tabindex="0" aria-label="Rules, scroll sideways">${S.r.map(([a, b]) => `<article><b>${a}</b><p>${b}</p></article>`).join('')}</div><div class="acts"><button class="btn alt" id="rp" aria-label="Previous rule">←</button><button class="btn alt" id="rn" aria-label="Next rule">→</button><button class="btn c" id="nx">Start the drill</button></div>`;
    const r = $('#rl'), go = d => r.scrollBy({ left: d * (r.firstElementChild.offsetWidth + 14), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); $('#rp').onclick = () => go(-1); $('#rn').onclick = () => go(1); r.onkeydown = e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(e.key === 'ArrowRight' ? 1 : -1); } }; $('#nx').onclick = () => to('drill');
  }
  if (tab === 'drill') {
    const lv = P.lv[t] || [], n = K.TIER[t].flat().length;
    pane.innerHTML = `<p>${n} kinds of question on this stop with new numbers every time, and ${WRITTEN[t].length} written ones. 80% right clears a level. A report with your time for each question follows.</p><p class="lab" id="szl">Questions in a round</p><div class="chips" id="sz" role="group" aria-labelledby="szl">${SIZES.map(z => `<button class="chip" data-n="${z}" aria-pressed="${z === roundSize}">${z}</button>`).join('')}</div><div class="lev">${LV.map((x, i) => `<button data-l="${i + 1}" id="lv${i + 1}"><b>${x}</b><span>${LVS[i]}</span><span class="${lv[i] ? 'done' : ''}">${lv[i] ? '✓ Cleared' : 'Aim: ' + long(aimOf(t, i + 1)) + ' each'}</span></button>`).join('')}</div>`;
    $('.lev').onclick = e => { const b = e.target.closest('[data-l]'); if (b) drill(t, +b.dataset.l); }; const c = $('#sz'); c.onclick = e => { const b = e.target.closest('[data-n]'); if (!b) return; roundSize = +b.dataset.n; c.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
  }
}

/* ---- your own set ---- */
let mine = { t: [], n: 10, l: 2 };
function build() {
  const chips = (id, a, cur) => `<div class="chips" id="${id}">${a.map(([v, n]) => `<button class="chip" data-v="${v}" aria-pressed="${v === cur}">${n}</button>`).join('')}</div>`;
  app.innerHTML = `${bar('build')}${plainTop('Build a set', 'Mix the topics you want. The report shows your time for each question and each topic.')}<div class="w body bld">${LINES.map(L => `<fieldset class="${L.c}"><legend>${L.name}</legend><div class="chips">${L.stops.map(t => `<button class="chip" data-t="${t}" aria-pressed="${mine.t.includes(t)}">${STOPS[t].n}</button>`).join('')}</div></fieldset>`).join('')}<h2>Questions</h2>${chips('bn', [[10, 10], [20, 20], [30, 30], [50, 50]], mine.n)}<h2>Level</h2>${chips('bl', [[1, LV[0]], [2, LV[1]], [3, LV[2]], [0, 'All levels']], mine.l)}<div class="acts"><button class="btn" id="go"></button></div></div>`;
  const go = $('#go'), sync = () => { const t = mine.t.length; go.disabled = !t; go.textContent = t ? `Start ${mine.n} questions from ${t} ${t === 1 ? 'topic' : 'topics'}` : 'Pick a topic'; }; sync();
  app.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { const t = b.dataset.t; mine.t = mine.t.includes(t) ? mine.t.filter(x => x !== t) : [...mine.t, t]; b.setAttribute('aria-pressed', mine.t.includes(t)); sync(); });
  for (const [id, k] of [['bn', 'n'], ['bl', 'l']]) $('#' + id).onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; mine[k] = +b.dataset.v; $('#' + id).querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); sync(); };
  go.onclick = startMine;
}
function mineKeys({ t: T, n, l }) { const out = [], order = shuffle(T); for (let i = 0; out.length < n; i++) out.push(keysFor(order[i % order.length], l || 1 + Math.floor(Math.random() * 3), 1, out.map(kindOf))[0]); return out; } // topics take turns
const startMine = () => round({ keys: mineKeys(mine), title: 'Your own set', kind: 'mix', quit: () => nav('build'), again: startMine });

/* ---- mistakes ---- */
function mistakes() {
  const by = {}; openMistakes().forEach(k => { const q = fromKey(k); if (q) by[q.t] = (by[q.t] || 0) + 1; else delete P.mist[k]; }); const m = openMistakes(), mx = Math.max(...Object.values(by), 1), go = () => { const k = shuffle(openMistakes()).slice(0, 10); if (!k.length) return nav('mistakes'); round({ keys: k, title: 'Mistakes', kind: 'mist', quit: () => nav('mistakes'), again: go }); };
  app.innerHTML = `${bar('mistakes')}${plainTop('Mistakes')}<div class="w body">${m.length ? `<p>${m.length} to redo. A question leaves the list when you get it right.</p><div class="acts"><button class="btn" id="go">Redo ${Math.min(10, m.length)} now</button></div><div class="res">${ORDER.filter(t => by[t]).map(t => `<span>${STOPS[t].n}</span><div class="bar ${lineOf(t).c}"><i style="width:${by[t] / mx * 100}%"></i></div><b>${by[t]}</b><em></em>`).join('')}</div>` : '<p>Nothing here. Wrong and skipped questions from drills and tests land on this page, so you can beat them later.</p><div class="acts"><button class="btn" id="hm">Go to the map</button></div>'}</div>`;
  const g = $('#go'), h = $('#hm'); if (g) g.onclick = go; if (h) h.onclick = () => nav('');
}

/* ---- reports ---- */
function reports() {
  const by = {}; P.sets.forEach(s => s.q.forEach(([k, sec, a]) => { const q = fromKey(k); if (!q) return; const b = by[q.t] = by[q.t] || { n: 0, r: 0, s: 0, g: 0 }; b.n++; b.s += sec; b.g += aimOf(q.t, q.l); b.r += hit(q, a); })); const ts = ORDER.filter(t => by[t]), mx = Math.max(...ts.map(t => Math.max(by[t].s, by[t].g) / by[t].n), 1);
  app.innerHTML = `${bar('reports')}${plainTop('Reports', P.sets.length ? `Your last ${P.sets.length === 1 ? 'set' : P.sets.length + ' sets'}. Open one to see the time for each question.` : '')}<div class="w body">${P.sets.length ? `<h2>Average time by topic</h2><p class="say">The small mark is the target.</p><div class="tq avg">${ts.map(t => { const b = by[t]; return `<div class="ro ${lineOf(t).c}"><span class="no">${STOPS[t].n}</span><span class="tk"><i style="width:${b.s / b.n / mx * 100}%"></i><u style="left:${b.g / b.n / mx * 100}%"></u></span><span class="tv">${secs(b.s / b.n).replace(' min', '')}</span><span class="tv">${Math.round(b.r / b.n * 100)}% right</span></div>`; }).join('')}</div><h2>Sets</h2><div class="srs">${P.sets.slice().reverse().map(setRow).join('')}</div>` : '<p>No sets yet. Finish one and its report is kept here: score, total time, and the time for every question.</p><div class="acts"><button class="btn" id="hm">Go to the map</button></div>'}</div>`; const h = $('#hm'); if (h) h.onclick = () => nav('');
}

/* ---- keeping progress ---- */
function progressPage(note = '') {
  const f = fileAge(), auto = file.handle && file.ok;
  app.innerHTML = `${bar('progress')}${plainTop('Progress', `${P.n} questions done, ${count()} of ${ORDER.length} stops cleared, ${P.sets.length} ${P.sets.length === 1 ? 'report' : 'reports'}.`)}<div class="w body">
  <p id="pn" class="say" role="status">${note}</p><div class="lev kp"><div class="lv"><b>In this browser</b><span>Saved after every question, with a second copy. It stays when you clear your browsing history. It is kept apart from the RBI pages.</span><span>Clearing “cookies and site data” erases it. Private windows do not keep it.</span></div>
  <div class="lv"><b>In a file you keep</b><span>Nothing in the browser can erase it. Use it to come back after clearing everything, or to move to another device.</span><span>${f ? `Last saved on ${dm(f.d)}${f.more > 0 ? `. You have done ${f.more} questions since.` : '. Up to date.'}` : 'No file saved yet.'}</span><div class="acts"><button class="btn" id="sf">Save progress file</button></div></div>
  <div class="lv"><b>Bring it back</b><span>Choose a progress file. It is joined with what is here, and the better result wins. Nothing is lost.</span><div class="acts"><label class="btn alt fl">Restore from a file<input type="file" id="rf" accept=".json,application/json"></label></div></div>
  ${file.can ? `<div class="lv"><b>Update the file by itself</b><span>${auto ? 'On. Your file is updated after every question.' : file.handle ? 'Paused. The browser asks again after a restart.' : 'Pick a file once. The site then writes to it after every question.'}</span><div class="acts"><button class="btn alt" id="af">${auto ? 'Turn off' : file.handle ? 'Turn on again' : 'Choose a file'}</button></div></div>` : ''}</div></div>`;
  const tell = t => { $('#pn').textContent = t; }, again = t => progressPage(t);
  $('#sf').onclick = () => { saveFile(); again('Progress file saved: ' + FILE); };
  $('#rf').onchange = async e => { const x = e.target.files[0]; if (!x) return; try { const a = P.n; restore(await x.text()); again(`Restored. ${count()} stops cleared, ${P.sets.length} reports${a ? ', joined with what was here' : ''}.`); } catch (err) { tell(err.message); e.target.value = ''; } };
  const af = $('#af'); if (af) af.onclick = async () => { try { if (auto) { await stopAuto(); again('Turned off. The file stays on your computer.'); } else { await chooseAuto(); again(file.ok ? 'On. Your file is updated after every question.' : 'The browser did not allow it.'); } } catch (e) { if (e.name !== 'AbortError') tell('That did not work: ' + e.message); } };
}

/* ---- tests ---- */
function mockHome() {
  const T = { C: 'Every C stop, and two from the foundations.', D: 'Stacks to shortest paths.', F: 'One question from each of the 25 stops after the foundations.' };
  app.innerHTML = `${bar('mock')}${plainTop('Tests', 'With the marks and the pace of the real paper.')}<div class="w body">${M ? `<div class="why"><h3>${EXAM[M.x].name} in progress</h3><p>${mmss(M.left)} left, ${M.a.filter(a => a !== null).length} answered.</p><div class="acts"><button class="btn" id="rs">Resume</button><button class="btn alt" id="ds">Discard it</button></div></div>` : `<div class="lev">${Object.entries(EXAM).map(([k, x]) => `<button id="m${k}"><b>${x.name}</b><span>${x.one} questions of 1 mark, ${x.two} of 2 marks. ${x.max} marks, ${x.min} minutes</span><span>${T[k]}</span></button>`).join('')}</div><p style="margin-top:20px;max-width:60ch">The real paper gives 180 minutes for 100 marks, so 1.8 minutes for each mark. These tests keep the same pace. Clear the sure questions first. Always answer an MSQ or a number question, because a wrong one costs nothing.</p>`}${P.mocks.length ? `<h2>Your scores</h2><div class="res">${P.mocks.slice(-8).map(m => { const n = `${EXAM[m.x].name}, ${dm(m.d)}`; return `<span>${P.sets.some(s => s.d === m.d) ? `<a href="#report-${m.d}">${n}</a>` : n}</span><div class="bar" style="--c:var(--blue)"><i style="width:${Math.max(0, m.s / EXAM[m.x].max * 100)}%"></i></div><b>${pts(m.s)}/${EXAM[m.x].max}</b><em></em>`; }).join('')}</div>` : ''}</div>`;
  if (M) { $('#rs').onclick = runMock; $('#ds').onclick = () => { M = null; saveM(); mockHome(); }; } else for (const k in EXAM) $('#m' + k).onclick = () => newMock(k);
}
route(); loadCopies();
