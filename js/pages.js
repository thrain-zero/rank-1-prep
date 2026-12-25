/* Pages and navigation. Each page has a plain #name, so it can be bookmarked. */
let view = 'home', want = null;                              // want: the tab to open on the next stop page
const nav = h => { if (location.hash.slice(1) === h) route(); else location.hash = h; };
const EXAMDAY = new Date(2027, 0, 18), daysLeft = () => Math.round((EXAMDAY - new Date(new Date().setHours(0, 0, 0, 0))) / 864e5), dm = d => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
const NAV = [['reasoning', 'Reasoning'], ['quant', 'Quant'], ['build', 'Build a set'], ['mock', 'Mocks'], ['mistakes', 'Mistakes'], ['reports', 'Reports'], ['progress', 'Progress']];
const bar = on => `<nav class="site" aria-label="Site"><div class="w"><div class="bt"><a class="br" href="#">Rank 1 prep</a>${timeLink(on === 'time')}</div><div>${NAV.map(([h, n]) => `<a href="#${h}" ${h === on ? 'aria-current="page"' : ''}>${n}</a>`).join('')}</div></div></nav>`;
const plainTop = (h, sub = '') => `<div class="top" style="--c:var(--ink);--ct:var(--bg)"><div class="w"><h1>${h}</h1>${sub ? `<p>${sub}</p>` : ''}</div></div>`;
function route(keep) {
  leave(); const h = location.hash.slice(1), y = scrollY, rep = h.match(/^report-(\d+)$/), pages = { 'rbi-grade-a': gradeA, reasoning: () => section('reasoning'), quant: () => section('quant'), mock: mockHome, mistakes, reports, build, time: timePage, progress: progressPage }; view = h || 'home';
  if (Object.hasOwn(STOPS, h)) stopPage(h, keep === true ? tabNow : want || 'play'); else if (rep) report(+rep[1]); else if (Object.hasOwn(pages, h)) pages[h](); else { view = 'home'; home(); } want = null; scrollTo(0, keep === true ? y : 0);
}
addEventListener('hashchange', () => route());

/* ---- home ---- */
const secNow = () => M ? EXAM[M.x].sec : Object.hasOwn(SECP, view) ? view : (s => s ? s.t ? secOf(s.t) : s.x ? EXAM[s.x].sec : secOf(fromKey(s.q[0][0])?.t || 'ineq') : 'reasoning')(P.sets.at(-1)); // the section the person is in, or was in last
const nextStop = s => orderOf(s).find(t => !cleared(t)), count = s => orderOf(s).filter(cleared).length, SN = { reasoning: 'Reasoning', quant: 'Quant' };
const contBand = (sec = secNow()) => { const nx = nextStop(sec), L = nx ? lineOf(nx) : null; return `<div class="next ${L ? L.c : ''}" ${L ? '' : 'style="--c:var(--ink);--ct:var(--bg)"'}><div class="w"><div><h2>${M ? EXAM[M.x].name + ' mock in progress' : nx ? 'Next stop: ' + STOPS[nx].full : `Every ${SN[sec]} stop is cleared`}</h2><p>${M ? mmss(M.left) + ' left on the clock' : nx ? SN[sec] + ', ' + L.name + ' line' : 'Take mocks and redo your mistakes.'}</p></div><button class="btn" id="go">${M ? 'Resume' : nx ? (count(sec) ? 'Continue' : 'Start here') : 'Take a mock'}</button></div></div>`; };
const onCont = (sec = secNow()) => { $('#go').onclick = () => M ? runMock() : nav(nextStop(sec) || 'mock'); };
const secCards = () => Object.keys(SN).map(k => `<a class="lv" href="#${k}"><b>${k === 'quant' ? 'Quantitative aptitude' : 'Reasoning'}</b><span>50 questions, 50 marks, 45 minutes</span><span class="done">${count(k)} of ${orderOf(k).length} stops cleared</span></a>`).join('');
const setRow = s => { const n = s.q.length, tot = s.q.reduce((a, x) => a + x[1], 0) + (s.arr || 0), r = right(s), c = s.t ? lineOf(s.t).c : ''; return `<a class="sr ${c}" href="#report-${s.d}"><i></i><span><b>${setName(s)}</b><small>${s.t ? LV[s.l - 1] + ', ' : ''}${dm(s.d)}</small></span><span><b>${r}/${n}</b><small>right</small></span><span><b>${mmss(tot)}</b><small>total</small></span><span><b>${secs(tot / n).replace(' min', '')}</b><small>each</small></span></a>`; };
const fileAge = () => { const f = local.get('rl1f'); return f && +f.d ? { d: +f.d, more: P.n - (+f.n || 0) } : null; };
function keepNote() { const f = fileAge(), auto = file.handle && file.ok; return auto ? `Your progress file is updated after every set.` : account ? 'Saved in this browser and with your Claude account.' : f ? `Saved in this browser. Last progress file: ${dm(f.d)}${f.more > 0 ? `, ${f.more} questions ago` : ''}.` : 'Saved in this browser. Clearing cookies and site data would erase it, so keep a progress file too.'; }
const SECT = [['Reasoning', 50, 45, 'reasoning'], ['Quantitative aptitude', 50, 45, 'quant'], ['English', 20, 15], ['General awareness', 50, 30], ['Descriptive English', 3, 45]];
function home() {
  const d = daysLeft(), last = P.sets.slice(-3).reverse();
  app.innerHTML = `${bar('')}<div class="w hero"><div><h1>Rank 1 prep</h1><p>${d > 1 ? 'RBI Grade A, one section at a time. Reasoning and Quant are ready.' : 'Trust your practice.'}</p></div><p class="cd"><b>${d > 0 ? d : d === 0 ? 'Today' : 'Done'}</b><span>${d > 0 ? (d === 1 ? 'day' : 'days') + ' to the exam on 18 January 2027' : 'Exam: 18 January 2027'}</span></p></div>
  ${homeTime()}
  <div class="w"><a class="ex" href="#rbi-grade-a"><span><b>RBI Grade A</b><span>Officers in Grade A (General), Panel Year 2026</span></span>${track(true)}<span class="gt">Open the Grade A plan</span></a>
  <a class="ex" href="gate-cse/"><span><b>GATE CSE</b><span>C programming, data structures and algorithms for GATE 2027</span></span><span class="gt">Open GATE CSE</span></a></div>
  ${contBand()}
  <div class="w secs"><h2>Sections</h2><div class="lev">${secCards()}</div></div>
  <div class="w two"><section><h2>Latest reports</h2>${last.length ? `<div class="srs">${last.map(setRow).join('')}</div><p><a href="#reports">All reports</a></p>` : '<p class="say">After each set you get your score, the total time and the time for every question. They collect here.</p>'}</section><section><h2>Your progress</h2><p class="say">${keepNote()}</p><p><a href="#progress">${P.n ? 'Save a progress file' : 'Restore progress from a file'}</a></p></section></div>`; onCont(); onHomeTime();
}
/* exam day as a line: each part is as long as its time */
function track(small) { return `<span class="trk ${small ? 'sm' : ''}">${SECT.map(([n, q, m, go]) => `<span class="${go ? 'on' : ''}" style="--m:${m}"><i></i><b>${n}</b><small>${m} min</small></span>`).join('')}</span>`; }

/* ---- RBI Grade A ---- */
function gradeA() {
  const d = daysLeft(), D = i => dm(new Date().setHours(12) + i * 864e5), a = Math.round(d * .45), b = Math.round(d * .75), all = ORDER.length, done = ORDER.filter(cleared).length;
  const phases = d >= 7 ? [[`${D(0)} to ${D(a)}`, 'Learn', `Clear all ${all} stops of Reasoning and Quant at RBI level. That is about ${Math.max(1, Math.ceil((all - done) / Math.max(1, a)))} a day. Start with the red lines.`], [`${D(a + 1)} to ${D(b)}`, 'Speed', 'Two puzzle sets, two data sets and one mixed set of 30 a day. Compare your time for each question with the target.'], [`${D(b + 1)} to ${D(d - 2)}`, 'Mocks', 'One mock of each section a day, at the time of the real exam. Redo every mistake on the same day.'], [D(d - 1), 'Rest', 'Read your traps once. No new questions.']] : null;
  app.innerHTML = `${bar('')}<div class="w head"><h1>RBI Grade A (General)</h1><p class="say">One computer-based exam on Monday, 18 January 2027. There is no separate second phase.</p></div>
  <div class="w"><h2 class="sr-h">The paper, drawn to time</h2>${track()}<p class="say">180 minutes. Each section has its own clock, so time saved in one does not move to the next.</p></div>
  ${contBand()}
  <div class="w secs"><h2>Sections</h2><div class="lev">${secCards()}</div><div class="lev">${SECT.slice(2).map(([n, q, m]) => `<div class="lv no"><b>${n}</b><span>${n === 'Descriptive English' ? 'Two short essays and a precis, 30 marks, 45 minutes' : `${q} questions, ${q} marks, ${m} minutes`}</span><span>Not built yet</span></div>`).join('')}</div></div>
  ${phases ? `<div class="band"><div class="w"><h2>From today to the exam</h2><ol class="sit">${phases.map(([w, t, x], i) => `<li class="${['red', 'gold', 'blue', ''][i]}"><small>${w}</small><b>${t}</b>${x}</li>`).join('')}</ol></div></div>` : ''}
  <div class="w exam"><div><h2>Marks</h2><dl><dt>Paper I, objective</dt><dd>170</dd><dt>Paper II, descriptive</dt><dd>30</dd><dt>Group activities</dt><dd>20</dd><dt>Interview</dt><dd>20</dd><dt>Total for the merit list</dt><dd>240</dd></dl></div><div><h2>Rules to remember</h2><ul><li>A wrong answer costs one third of a mark. A blank costs nothing.</li><li>Paper I has a minimum mark in every section and in total.</li><li>The panel has 40 posts in the General stream.</li></ul><p class="say">Source: RBI advertisement for Panel Year 2026 (<a href="https://www.bankersadda.com/wp-content/uploads/multisite/2026/12/04102122/DARODR04122026A37D848FD2444868BB31132061902C99-1.pdf">PDF copy</a>), checked on 25 December 2026. Confirm on your admit card.</p></div></div>`; onCont();
}

/* ---- a section: the map is the menu ---- */
const SECP = {
  reasoning: { h: 'Reasoning, start to finish', p: 'Learn the idea, play, beat the clock.', sit: [['red', 'Quick marks', 'Six stops. These are the fastest marks in the paper.'], ['blue', 'Figure it out', 'Four stops. Draw everything, hold nothing in your head.'], ['gold', 'Rows, tables, floors', 'About 25 of 60 questions in the June 2026 Grade B paper were puzzles.'], ['gold', 'Dates, groups, mixed sets', 'Vacant seats, families and three details at once.'], ['plum', 'Read and judge', 'Five stops. That paper had about 10 critical reasoning questions.'], ['', 'Mocks and mistakes', 'Full mocks. Redo every miss until the list is empty.']], b: ['60 for 60 marks', '45 minutes'], src: '' },
  quant: { h: 'Quant, start to finish', p: 'Short theory first, then questions against the clock.', sit: [['red', 'Quick marks', 'Five stops. Series and approximation were 8 of 30 questions in the June 2026 Grade B paper.'], ['blue', 'Money and shares', 'Seven stops. They also feed most data sets, so clear them early.'], ['gold', 'Rate, shape, chance', 'Eight stops. Find the work, distance or ways in one unit first.'], ['plum', 'Read the data', 'Tables, graphs, pies, caselets. That paper had 13 data questions out of 30.'], ['plum', 'Statistics and sufficiency', 'Two stops. For Grade A, RBI adds data analysis to this section.'], ['', 'Mocks and mistakes', 'Full mocks. Redo every miss until the list is empty.']], b: ['30 for 30 marks', '25 minutes'], src: '<div class="w"><p class="say src">Topic counts of the June 2026 paper: <a href="https://edutap.in/news/detailed-qre-analysis-of-rbi-grade-b-phase-1-2026-exam/">EduTap</a> and <a href="https://www.careerpower.in/blog/rbi-grade-b-exam-analysis-2026">Career Power</a>. RBI has not published the topic split for Grade A.</p></div>' },
};
function section(id) {
  const Z = SECP[id], all = orderOf(id), done = count(id), om = openMistakes().filter(k => secOf(fromKey(k)?.t || 'ineq') === id).length, d = daysLeft();
  app.innerHTML = `${bar(id)}<div class="w head"><p class="crumb"><a href="#rbi-grade-a">RBI Grade A</a></p><h1>${Z.h}</h1><p class="say">${all.length} stops, then the mock. ${Z.p} A stop fills in when you score 80% at RBI level.</p></div><div class="w" id="mapw"></div>${contBand(id)}
  <div class="w stats"><div><b>${done}<span> of ${all.length}</span></b><span>stops cleared</span></div><div><b>${om}</b><span>mistakes to redo</span>${om ? '<br><a href="#mistakes">Redo them</a>' : ''}</div><div><b>${d > 0 ? d : 'Now'}</b><span>${d > 0 ? 'days to the exam' : 'Exam: 18 Jan 2027'}</span></div></div>
  <div class="band"><div class="w"><h2>All of it in six sittings</h2><ol class="sit" style="--k:3">${Z.sit.map(([c, a, b]) => `<li class="${c}"><b>${a}</b>${b}</li>`).join('')}</ol></div></div>
  <div class="w exam"><div><h2>Grade A (General)</h2><dl><dt>Questions</dt><dd>50 for 50 marks</dd><dt>Time</dt><dd>45 minutes, timed separately</dd><dt>Wrong answer</dt><dd>−⅓</dd><dt>Exam</dt><dd>18 January 2027</dd></dl></div><div><h2>Grade B Phase I</h2><dl><dt>Questions</dt><dd>${Z.b[0]}</dd><dt>Time</dt><dd>${Z.b[1]}</dd><dt>Wrong answer</dt><dd>−¼</dd><dt>Pattern</dt><dd>as in June 2026</dd></dl></div></div>${Z.src}`;
  const mw = $('#mapw'), draw = () => { const W = Math.round(mw.clientWidth - parseFloat(getComputedStyle(mw).paddingLeft) * 2); if (W > 0 && W !== draw.w) { draw.w = W; mw.innerHTML = mapSVG(W, id); } }; draw(); const mapRO = new ResizeObserver(() => mw.isConnected ? draw() : mapRO.disconnect()); mapRO.observe(mw); onCont(id);
}

/* ---- one stop ---- */
let tabNow = 'play';
const notesHTML = t => { const N = NOTES[t], ul = (a, tag = 'ul') => `<${tag}>${a.map(x => `<li>${x}</li>`).join('')}</${tag}>`; return `<div class="nt"><section><h2>What they ask</h2>${ul(N.ask)}</section><section><h2>How to work</h2>${ul(N.how, 'ol')}</section><section class="egx"><h2>Worked example</h2><p><b>${N.ex[0]}</b></p><p>${N.ex[1]}</p></section>${N.f ? `<section class="fx"><h2>Formulas to know</h2><dl>${N.f.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></section>` : ''}<section><h2>Traps</h2>${ul(N.trap)}</section><section><h2>Save time</h2><p>${N.tip}</p></section></div>`; };
/* every question type of a stop, each opened as a solved example with new numbers */
const typesOf = t => Object.keys((isD(t) ? Q.S : Q.T)[t]);
function types(pane, t) {
  const D = isD(t), of = l => (D ? Q.setNames : Q.names)(t, l), make = id => D ? Q.set(t, id, rnd()).slice() : [Q.one(t, id, rnd())], bx = document.createElement('section'); bx.className = 'ty';
  const text = q => plain((D ? q.s.replace(/<(figure|div class="tb)[^]*$/, '').match(/<p>.*?<\/p>/)?.[0] || q.s : isPlain(q) ? q.q : /<table/.test(q.s) ? `Table: ${q.q}` : q.s + ' ' + q.q).replace(/<\/p>/g, ' ')).trim(), isPlain = q => !q.s, one = q => `<p class="ask">${q.q}</p>${optHTML(q, j => j === q.a ? 'right' : '').replace(/<button/g, '<button disabled')}<div class="why ok">${q.e}</div>`, body = a => `${a[0].s ? `<div class="stem">${a[0].s}</div>` : ''}${a.map(one).join('')}`;
  bx.innerHTML = `<h2>${D ? 'Every kind of data set' : 'Every question type'}, solved</h2><p class="say">${typesOf(t).length} ${D ? 'kinds, five questions each' : 'types'}. Open one to see how it is worked out.</p>${[1, 2, 3].map(l => `<h3>${LV[l - 1]}</h3><div class="tq">${of(l).map(id => { const a = make(id); bx[id] = a; return `<details data-id="${id}"><summary><span>${text(a[0])}</span></summary><div class="dt"></div></details>`; }).join('')}</div>`).join('')}`;
  bx.querySelectorAll('details').forEach(e => e.ontoggle = () => { const b = $('.dt', e); if (e.open && !b.innerHTML) b.innerHTML = body(bx[e.dataset.id]); }); pane.append(bx);
}
function stopPage(t, tab) {
  leave(); view = t; const S = STOPS[t], L = lineOf(t); tab = tab || 'play'; tabNow = tab; const T = [['play', 'Play'], ['learn', 'Concepts'], ['rules', 'Rules'], ['drill', 'Drill']];
  app.innerHTML = `<div class="${L.c}"><div class="top"><div class="w"><button id="bk">← Map</button><h1>${S.full}</h1></div></div><div class="w body"><div class="tabs" role="tablist">${T.map(([k, n]) => `<button role="tab" id="tb-${k}" aria-selected="${k === tab}" data-k="${k}">${n}</button>`).join('')}</div><div id="pane"></div></div></div>`;
  $('#bk').onclick = () => nav(secOf(t)); $('.tabs').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { stopPage(t, b.dataset.k); $('#tb-' + b.dataset.k).focus(); } };
  const pane = $('#pane'), then = (n, to) => { pane.insertAdjacentHTML('beforeend', `<div class="acts"><button class="btn c" id="nx">${n}</button></div>`); $('#nx').onclick = () => { stopPage(t, to); scrollTo(0, 0); }; };
  if (tab === 'play') {
    if (isPz(t)) { const p = PZ.find(x => x.t === t && x.l === 1); pane.innerHTML = '<p>Press <b>Next clue</b> to see the order a fast solver uses, or place people yourself: tap a name, then a seat.</p><div id="toy" style="margin-top:14px"></div>'; board($('#toy'), p, { help: true }); }
    else { pane.innerHTML = `<p>${S.play}</p><div class="toy" id="toy"></div>`; TOY[t]($('#toy')); } then('Next: concepts', 'learn');
  }
  if (tab === 'learn') { pane.innerHTML = notesHTML(t); if (isQ(t)) types(pane, t); then('Next: rules', 'rules'); }
  if (tab === 'rules') {
    pane.innerHTML = `<div class="rules" id="rl" tabindex="0" aria-label="Rules, scroll sideways">${S.r.map(([a, b]) => `<article><b>${a.replace(/</g, '&lt;')}</b><p>${b}</p></article>`).join('')}</div><div class="acts"><button class="btn alt" id="rp" aria-label="Previous rule">←</button><button class="btn alt" id="rn" aria-label="Next rule">→</button><button class="btn c" id="nx">Start the drill</button></div>`;
    const r = $('#rl'), go = d => r.scrollBy({ left: d * (r.firstElementChild.offsetWidth + 14), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); $('#rp').onclick = () => go(-1); $('#rn').onclick = () => go(1); r.onkeydown = e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(e.key === 'ArrowRight' ? 1 : -1); } }; $('#nx').onclick = () => { stopPage(t, 'drill'); scrollTo(0, 0); };
  }
  if (tab === 'drill') {
    const lv = P.lv[t] || [], z = SIZES(t), cur = roundSize(t), all = isPz(t) ? PZ.filter(p => p.t === t).length : isJ(t) ? CRQ.CR[t].length : 0;
    pane.innerHTML = `<p>${isPz(t) ? `Five questions on each puzzle. ${all} puzzles on this stop.` : isJ(t) ? `${all} questions on this stop${t === 'passage' ? ', three on each passage' : ''}. New ones come first.` : isD(t) ? `Five questions on each set of data. ${typesOf(t).length} kinds of set on this stop, with new numbers every time.` : isQ(t) ? `${typesOf(t).length} question types on this stop, with new numbers every time.` : 'Every round is new.'} 80% right clears a level. A report with your time for each question follows.</p>${isPz(t) ? '' : `<p class="lab" id="szl">Questions in a round</p><div class="chips" id="sz" role="group" aria-labelledby="szl">${z.map(n => `<button class="chip" data-n="${n}" aria-pressed="${n === cur}">${n}</button>`).join('')}</div>`}<div class="lev">${LV.map((n, i) => `<button data-l="${i + 1}" id="lv${i + 1}"><b>${n}</b><span>${LVS[i]}</span><span class="${lv[i] ? 'done' : ''}">${lv[i] ? '✓ Cleared' : isPz(t) ? 'Aim: ' + setAim(t, i + 1) / 60 + ' minutes a set' : 'Aim: ' + S.sec + ' seconds each'}</span></button>`).join('')}</div>`;
    $('.lev').onclick = e => { const b = e.target.closest('[data-l]'); if (b) drill(t, +b.dataset.l); }; const c = $('#sz'); if (c) c.onclick = e => { const b = e.target.closest('[data-n]'); if (!b) return; sizes[t] = +b.dataset.n; c.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
  }
}

/* ---- your own set ---- */
let mine = { t: [], n: 10, l: 2 };
function build() {
  const opts = LINES.filter(L => L.id !== 'puzzle'), chips = (id, a, cur) => `<div class="chips" id="${id}">${a.map(([v, n]) => `<button class="chip" data-v="${v}" aria-pressed="${v === cur}">${n}</button>`).join('')}</div>`;
  app.innerHTML = `${bar('build')}${plainTop('Build a set', 'Mix the topics you want. The report shows your time for each question and each topic.')}<div class="w body bld">${opts.map((L, i) => `${i && L.sec === opts[i - 1].sec ? '' : `<h2>${SN[L.sec || 'reasoning']}</h2>`}<fieldset class="${L.c}"><legend>${L.name}</legend><div class="chips">${L.stops.map(t => `<button class="chip" data-t="${t}" aria-pressed="${mine.t.includes(t)}">${STOPS[t].n}</button>`).join('')}</div></fieldset>`).join('')}<p class="say">Puzzle sets run on their own stops and in the mocks. Data sets come in groups of five.</p><h2>Questions</h2>${chips('bn', [[10, 10], [20, 20], [30, 30], [50, 50]], mine.n)}<h2>Level</h2>${chips('bl', [[1, LV[0]], [2, LV[1]], [3, LV[2]], [0, 'All levels']], mine.l)}<div class="acts"><button class="btn" id="go"></button></div></div>`;
  const go = $('#go'), sync = () => { const t = mine.t.length; go.disabled = !t; go.textContent = t ? `Start ${mine.n} questions from ${t} ${t === 1 ? 'topic' : 'topics'}` : 'Pick a topic'; }; sync();
  app.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { const t = b.dataset.t; mine.t = mine.t.includes(t) ? mine.t.filter(x => x !== t) : [...mine.t, t]; b.setAttribute('aria-pressed', mine.t.includes(t)); sync(); });
  for (const [id, k] of [['bn', 'n'], ['bl', 'l']]) $('#' + id).onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; mine[k] = +b.dataset.v; $('#' + id).querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); sync(); };
  go.onclick = startMine;
}
function mineKeys({ t: T, n, l }) { // topics take turns; questions on the same data, machine or passage stay together
  const out = [], seen = new Set(), order = shuffle(T), bank = {}, id = k => k.split(':').slice(0, 3).join(':');
  for (let i = 0, dry = 0; out.length < n && dry < order.length * 3; i++) {
    const t = order[i % order.length], L = l || 1 + Math.floor(Math.random() * 3), want = t === 'machine' || isD(t) ? 5 : t === 'passage' ? 3 : isJ(t) ? 1 : Math.max(1, Math.round(n / T.length / 3)); let k;
    if (isQ(t)) k = (bank[t + L] = bank[t + L]?.length ? bank[t + L] : quantKeys(t, L, 60)).splice(0, want);
    else k = keysFor(t, L, isJ(t) && t !== 'passage' ? 40 : t === 'passage' ? 60 : want).filter(k => !isJ(t) || !seen.has(id(k))).slice(0, want);
    if (!k.length) { dry++; continue; } dry = 0; k.forEach(x => seen.add(id(x))); out.push(...k);
  }
  return out.slice(0, n);
}
const startMine = () => { const keys = mineKeys(mine); round({ keys, title: 'Your own set', kind: 'mix', quit: () => nav('build'), again: startMine }); };

/* ---- mistakes ---- */
function mistakes() {
  const by = {}; openMistakes().forEach(k => { const q = fromKey(k); if (q) by[q.t] = (by[q.t] || 0) + 1; else delete P.mist[k]; }); const m = openMistakes(), mx = Math.max(...Object.values(by), 1), go = () => { const k = shuffle(openMistakes()).slice(0, 10); if (!k.length) return nav('mistakes'); round({ keys: k, title: 'Mistakes', kind: 'mist', quit: () => nav('mistakes'), again: go }); };
  app.innerHTML = `${bar('mistakes')}${plainTop('Mistakes')}<div class="w body">${m.length ? `<p>${m.length} to redo. A question leaves the list when you get it right.</p><div class="acts"><button class="btn" id="go">Redo ${Math.min(10, m.length)} now</button></div><div class="res">${ORDER.filter(t => by[t]).map(t => `<span>${STOPS[t].n}</span><div class="bar ${lineOf(t).c}"><i style="width:${by[t] / mx * 100}%"></i></div><b>${by[t]}</b><em></em>`).join('')}</div>` : '<p>Nothing here. Wrong and skipped questions from drills and mocks land on this page, so you can beat them later.</p><div class="acts"><button class="btn" id="hm">Go to the map</button></div>'}</div>`;
  const g = $('#go'), h = $('#hm'); if (g) g.onclick = go; if (h) h.onclick = () => nav(secNow());
}

/* ---- reports ---- */
function reports() {
  const by = {}; P.sets.forEach(s => s.q.forEach(([k, sec, pick]) => { const q = fromKey(k); if (!q || q.pz) return; const b = by[q.t] = by[q.t] || { n: 0, r: 0, s: 0 }; b.n++; b.s += sec; b.r += pick === q.a; })); const ts = ORDER.filter(t => by[t]), mx = Math.max(...ts.map(t => Math.max(by[t].s / by[t].n, STOPS[t].sec)), 1);
  app.innerHTML = `${bar('reports')}${plainTop('Reports', P.sets.length ? `Your last ${P.sets.length === 1 ? 'set' : P.sets.length + ' sets'}. Open one to see the time for each question.` : '')}<div class="w body">${P.sets.length ? `${ts.length ? `<h2>Average time by topic</h2><p class="say">The small mark is the target.</p><div class="tq avg">${ts.map(t => { const a = by[t].s / by[t].n, T = STOPS[t].sec; return `<div class="ro ${lineOf(t).c}"><span class="no">${STOPS[t].n}</span><span class="tk"><i class="${a > T ? 'over' : ''}" style="width:${a / mx * 100}%"></i><u style="left:${T / mx * 100}%"></u></span><span class="tv">${secs(a)}</span><span class="tv">${Math.round(by[t].r / by[t].n * 100)}% right</span></div>`; }).join('')}</div>` : ''}<h2>Sets</h2><div class="srs">${P.sets.slice().reverse().map(setRow).join('')}</div>` : '<p>No sets yet. Finish one and its report is kept here: score, total time, and the time for every question.</p><div class="acts"><button class="btn" id="hm">Go to the map</button></div>'}</div>`; const h = $('#hm'); if (h) h.onclick = () => nav(secNow());
}

/* ---- keeping progress ---- */
function progressPage(note = '') {
  const f = fileAge(), inClaude = !!window.claude?.use, auto = file.handle && file.ok;
  app.innerHTML = `${bar('progress')}${plainTop('Progress', `${P.n} questions done, ${ORDER.filter(cleared).length} of ${ORDER.length} stops cleared, ${P.sets.length} reports.`)}<div class="w body">
  <p id="pn" class="say" role="status">${note}</p><div class="lev kp"><div class="lv"><b>In this browser</b><span>Saved after every question, with a second copy. It stays when you clear your browsing history.</span><span>Clearing “cookies and site data” erases it. Private windows do not keep it.</span>${account ? '<span class="done">Also saved with your Claude account, so it comes back on any device where you sign in.</span>' : ''}</div>
  <div class="lv"><b>In a file you keep</b><span>It holds your results, your mistakes and your daily time. Nothing in the browser can erase it. Use it to come back after clearing everything, or to move to another device.</span><span>${f ? `Last saved on ${dm(f.d)}${f.more > 0 ? `. You have done ${f.more} questions since.` : '. Up to date.'}` : 'No file saved yet.'}</span><div class="acts"><button class="btn" id="sf">Save progress file</button></div></div>
  <div class="lv"><b>Bring it back</b><span>Choose a progress file. It is joined with what is here, and the better result wins. Nothing is lost.</span><div class="acts"><label class="btn alt fl">Restore from a file<input type="file" id="rf" accept=".json,application/json"></label></div></div>
  ${file.can ? `<div class="lv"><b>Update the file by itself</b><span>${auto ? 'On. Your file is updated after every question.' : file.handle ? 'Paused. The browser asks again after a restart.' : 'Pick a file once. The site then writes to it after every question.'}</span><div class="acts"><button class="btn alt" id="af">${auto ? 'Turn off' : file.handle ? 'Turn on again' : 'Choose a file'}</button></div></div>` : ''}</div></div>`;
  const tell = t => { $('#pn').textContent = t; }, again = t => progressPage(t);
  $('#sf').onclick = async () => { try { await saveFile(); again('Progress file saved: ' + FILE); } catch (e) { tell(inClaude ? 'The file was not saved. You can try again.' : e.message); } };
  $('#rf').onchange = async e => { const x = e.target.files[0]; if (!x) return; try { const a = P.n; restore(await x.text()); again(`Restored. ${ORDER.filter(cleared).length} stops cleared, ${P.sets.length} reports${a ? ', joined with what was here' : ''}.`); } catch (err) { tell(err.message); e.target.value = ''; } };
  const af = $('#af'); if (af) af.onclick = async () => { try { if (auto) { await stopAuto(); again('Turned off. The file stays on your computer.'); } else { await chooseAuto(); again(file.ok ? 'On. Your file is updated after every question.' : 'The browser did not allow it.'); } } catch (e) { if (e.name !== 'AbortError') tell('That did not work: ' + e.message); } };
}

/* ---- mocks ---- */
function mockHome() {
  const bp = x => { const b = BP[x], q = QBP[x]; if (q) return `${q.di * 5} on data sets, ${q.approx + q.numser + q.quad + q.qcomp} on series, simplification${q.quad ? ', quadratics' : ''} and quantities, ${q.rest} on arithmetic${q.stats ? `, ${q.qds + q.stats} on sufficiency and statistics` : ''}`; return `${b.pz * 5} on puzzles, ${b.cr} on critical reasoning, ${b.machine} on machine input, ${EXAM[x].n - b.pz * 5 - b.cr - b.machine} short questions`; };
  app.innerHTML = `${bar('mock')}${plainTop('Full mock tests')}<div class="w body">${M ? `<div class="why"><h3>${EXAM[M.x].name} mock in progress</h3><p>${mmss(M.left)} left, ${M.a.filter(a => a !== null).length} answered.</p><div class="acts"><button class="btn" id="rs">Resume</button><button class="btn alt" id="ds">Discard it</button></div></div>` : `${Object.keys(SN).map(k => `<h2>${SN[k]}</h2><div class="lev">${Object.keys(EXAM).filter(x => EXAM[x].sec === k).map(x => `<button id="m${x}" data-x="${x}"><b>${EXAM[x].name.replace(SN[k] + ' ', '')}</b><span>${EXAM[x].n} questions, ${EXAM[x].min} minutes, −${EXAM[x].nt}</span><span>${bp(x)}</span></button>`).join('')}</div>`).join('')}<p style="margin-top:20px;max-width:60ch">Take the short questions first. Leave any puzzle or data set that gives nothing after two minutes. RBI has not published the topic split for Grade A, so both mocks follow the June 2026 Grade B paper, with statistics and data sufficiency added to Quant.</p>`}${P.mocks.length ? `<h2>Your scores</h2><div class="res">${P.mocks.slice(-8).map(m => `<span>${P.sets.some(s => s.d === m.d) ? `<a href="#report-${m.d}">${EXAM[m.x].name}, ${dm(m.d)}</a>` : `${EXAM[m.x].name}, ${dm(m.d)}`}</span><div class="bar" style="--c:var(--blue)"><i style="width:${Math.max(0, m.s / EXAM[m.x].n * 100)}%"></i></div><b>${m.s.toFixed(1).replace('-', '−')}/${EXAM[m.x].n}</b><em></em>`).join('')}</div>` : ''}</div>`;
  if (M) { $('#rs').onclick = runMock; $('#ds').onclick = () => { M = null; saveM(); mockHome(); }; } else app.querySelectorAll('[data-x]').forEach(b => b.onclick = () => newMock(b.dataset.x));
}
route(); loadCopies();
