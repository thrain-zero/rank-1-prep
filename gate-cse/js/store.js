/* Progress of the GATE section. P holds everything learned so far, M a test in progress.
   It is kept apart from the RBI pages: every name in localStorage gets "gate-" in front, the second copy has its own database, and the progress file has its own name.
   ../js/time.js is shared with the RBI pages. It uses the names P, merge, save, local, busy, app, bar, plainTop and home from here and from js/pages.js. */
const $ = (s, r = document) => r.querySelector(s), app = $('#app'), rnd = () => Math.floor(Math.random() * 4294967295);
const lineOf = t => LINES.find(l => l.stops.includes(t)), ORDER = LINES.flatMap(l => l.stops), linesOf = k => LINES.filter(l => l.track === k), stopsIn = k => linesOf(k).flatMap(l => l.stops); // track: 'cs', 'ma' or 'ga', the three sections of the map
const LV = ['Warm-up', 'GATE level', 'Rank level'], LVS = ['Get the idea working. 1 mark each', 'Exam-style, 1 mark each. Clears the stop', 'Exam-style, 2 marks each. For a high rank'];
const EXAM = { C: { one: 5, two: 10, min: 45, name: 'C test' }, D: { one: 5, two: 10, min: 45, name: 'Data structures and algorithms test' }, F: { one: 10, two: 15, min: 72, name: 'Full test' }, A: { one: 5, two: 5, min: 27, name: 'General aptitude test' }, N: { one: 5, two: 10, min: 45, name: 'Mathematics test' } };
for (const x of Object.values(EXAM)) { x.n = x.one + x.two; x.max = x.one + 2 * x.two; }
const blank = () => ({ lv: {}, mist: {}, mocks: [], n: 0, sets: [], goals: [], days: {}, plan: { done: {} } }); // goals and days: ../js/time.js, plan: plan.js
const KEY = /^[gw]:[a-z]{1,12}(:\d{1,10}){2,3}$/, KINDS = ['drill', 'mist', 'mock', 'mix'], MAXSETS = 60, MAXGOALS = 100, MAXDAYS = 120;

/* An answer is null (skipped), an option number, a list of option numbers, or typed text such as "-12".
   One finished set: { d: when, k: kind, t: stop, l: level, x: test, rd: seconds reading answers, of: planned length if it was ended early, q: [[key, seconds, answer]] } */
const cleanPick = x => Number.isInteger(x) && x >= 0 && x < 4 ? x : Array.isArray(x) ? (a => a.length ? a : null)([...new Set(x.filter(i => Number.isInteger(i) && i >= 0 && i < 4))].sort()) : typeof x === 'string' && /^-?\d{1,15}(\.\d{1,6})?$/.test(x) ? x : null;
function cleanSet(s) {
  if (!s || !+s.d || !KINDS.includes(s.k) || !Array.isArray(s.q)) return null; const sec = v => Math.min(36000, Math.max(0, Math.round((+v || 0) * 10) / 10));
  const q = s.q.filter(x => Array.isArray(x) && KEY.test(x[0])).slice(0, 100).map(x => [String(x[0]), sec(x[1]), cleanPick(x[2])]); if (!q.length) return null;
  const o = { d: +s.d, k: s.k, q }; if (Object.hasOwn(STOPS, s.t)) o.t = s.t; if ([1, 2, 3].includes(+s.l)) o.l = +s.l; if (Object.hasOwn(EXAM, s.x)) o.x = s.x;
  if ((s.k === 'drill' && !(o.t && o.l)) || (s.k === 'mock' && !o.x)) return null; if (+s.rd) o.rd = sec(s.rd); if (+s.of > s.q.length) o.of = Math.min(100, Math.floor(+s.of)); return o;
}
const realDay = (k, soon) => { const t = /^20\d\d-\d\d-\d\d$/.test(k) ? Date.parse(k + 'T00:00:00Z') : NaN; return t < soon && new Date(t).toISOString().slice(0, 10) === k; };
function merge(a, b) { // safe in any order: best level wins, newest mistake record wins, sets are joined
  const o = blank(), ob = x => x && typeof x === 'object' ? x : {}, has = Object.hasOwn, soon = Date.now() + 2 * 864e5, list = x => Array.isArray(x) ? x : [];
  for (const s of [ob(a), ob(b)]) {
    for (const t in ob(s.lv)) if (has(STOPS, t)) o.lv[t] = [0, 1, 2].map(i => Math.max((o.lv[t] || [0, 0, 0])[i], Number((s.lv[t] || [])[i]) ? 1 : 0));
    for (const k in ob(s.mist)) if (KEY.test(k)) { const v = s.mist[k]; if (Array.isArray(v) && (!has(o.mist, k) || +v[1] > o.mist[k][1])) o.mist[k] = [v[0] ? 1 : 0, +v[1] || 0]; }
    for (const m of list(s.mocks)) if (m && +m.d && has(EXAM, m.x) && !o.mocks.some(z => z.d === +m.d)) o.mocks.push({ d: +m.d, x: m.x, s: +m.s || 0 });
    for (const x of list(s.sets)) { const c = cleanSet(x); if (c && !o.sets.some(z => z.d === c.d)) o.sets.push(c); }
    o.n = Math.max(o.n, +s.n || 0);
    for (const g of list(s.goals)) if (Array.isArray(g) && Number.isInteger(g[0]) && (g[0] === 0 || g[0] >= 5 && g[0] <= 960) && +g[1] > 0 && +g[1] < soon && !o.goals.some(z => z[1] === +g[1])) o.goals.push([g[0], +g[1]]);
    for (const k in ob(s.days)) if (realDay(k, soon)) for (const w in ob(s.days[k])) { const v = Math.min(86400, Math.floor(+s.days[k][w])); if (/^[a-z0-9]{8}$/.test(w) && v > 0) { const y = o.days[k] = o.days[k] || {}; y[w] = Math.max(has(y, w) ? y[w] : 0, v); } }
  }
  const stamp = v => Array.isArray(v) && +v[1] > 0 && +v[1] < soon; // the plan: the newest choice wins
  for (const s of [ob(ob(a).plan), ob(ob(b).plan)]) { if (stamp(s.h) && +s.h[0] >= 1 && +s.h[0] <= 16 && !(o.plan.h?.[1] >= +s.h[1])) o.plan.h = [+s.h[0], +s.h[1]]; for (const k in ob(s.done)) if (/^[a-z]{1,6}(:\d{1,2})?$/.test(k) && stamp(s.done[k]) && !(has(o.plan.done, k) && o.plan.done[k][1] >= +s.done[k][1])) o.plan.done[k] = [s.done[k][0] ? 1 : 0, +s.done[k][1]]; }
  const ks = Object.keys(o.mist).sort((x, y) => o.mist[y][1] - o.mist[x][1]); ks.slice(300).forEach(k => delete o.mist[k]); for (const k of ['mocks', 'sets']) o[k].sort((x, y) => x.d - y.d); o.sets = o.sets.slice(-MAXSETS);
  o.goals.sort((x, y) => x[1] - y[1]); o.goals = o.goals.slice(-MAXGOALS); Object.keys(o.days).sort().slice(0, -MAXDAYS).forEach(k => delete o.days[k]); return o;
}
let P = blank(), M = null, busy = false;                    // busy: a set is running, so the page must not redraw
const local = { get(k) { try { return JSON.parse(localStorage.getItem('gate-' + k)); } catch (e) { return null; } }, set(k, v) { try { v === null ? localStorage.removeItem('gate-' + k) : localStorage.setItem('gate-' + k, JSON.stringify(v)); return true; } catch (e) { return false; } } };

/* ---- a question is stored as a short key and rebuilt from it, so a saved mistake is the same question later ----
   g:stop:level:kind:seed   made by js/gen-*.js. kind is the place of the generator in its level
   w:stop:number:seed       written, from data/written.js. The seed only sets the order of the options */
const typeOf = x => x.k || (x.n > 1 || x.many ? 'msq' : 'mcq');
function written(t, i, seed) {
  const x = WRITTEN[t][i], k = typeOf(x), s = (x.s || '') + (x.c ? K.code(x.c) : ''), q = { t, l: x.l, k, q: x.q, s, e: `<p>${x.e}</p>` }; if (k === 'nat') return { ...q, a: x.a, tol: 0 };
  K.seed(seed); const o = K.shuf([0, 1, 2, 3]), yes = o.map((y, j) => y < (x.n || 1) ? j : -1).filter(j => j >= 0); return { ...q, o: o.map(j => x.o[j]), a: k === 'msq' ? yes : yes[0] };
}
function fromKey(k) {
  if (!KEY.test(k)) return null; const [z, t, a, b, c] = k.split(':'); let q; if (!Object.hasOwn(STOPS, t)) return null;
  try { if (z === 'g') { if (!K.TIER[t][+a - 1][+b]) return null; K.seed(+c); q = K.GEN[t](+a, +b); } else q = written(t, +a, +b); } catch (e) { return null; }
  q.key = k; return q;
}
const hit = (q, a) => a === null || a === undefined ? false : q.k === 'mcq' ? a === q.a : q.k === 'msq' ? Array.isArray(a) && a.length === q.a.length && a.every(i => q.a.includes(i)) : typeof a === 'string' && Math.abs(+a - q.a) <= (q.tol || 0) + 1e-9;
const worth = q => q.l === 3 ? 2 : 1, marksFor = (q, a) => hit(q, a) ? worth(q) : a !== null && q.k === 'mcq' ? -worth(q) / 3 : 0;
const aimOf = (t, l) => Math.round(STOPS[t].sec * [.7, 1, 1.4][l - 1] / 5) * 5;
const goodMock = m => m && Object.hasOwn(EXAM, m.x) && Array.isArray(m.k) && m.k.length === EXAM[m.x].n && m.k.every(fromKey) && [m.a, m.sp].every(a => Array.isArray(a) && a.length === m.k.length) && Array.isArray(m.f) && Number.isFinite(m.left) ? { ...m, a: m.a.map(cleanPick), i: Math.min(m.k.length - 1, Math.max(0, m.i | 0)) } : null;
P = merge(P, local.get('rl1')); M = goodMock(local.get('rl1m'));

/* ---- second copy in this browser ---- */
const idb = { open: null, async box(mode) { if (!this.open) this.open = new Promise((ok, no) => { const r = indexedDB.open('rank-1-prep-gate', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); return (await this.open).transaction('kv', mode).objectStore('kv'); }, async get(k) { try { const s = await this.box('readonly'); return await new Promise((ok, no) => { const r = s.get(k); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); } catch (e) { return undefined; } }, async set(k, v) { try { const s = await this.box('readwrite'); await new Promise((ok, no) => { const r = v === undefined ? s.delete(k) : s.put(v, k); r.onsuccess = ok; r.onerror = () => no(r.error); }); return true; } catch (e) { return false; } } };
function save() { local.set('rl1', P); clearTimeout(save.t); save.t = setTimeout(() => { idb.set('progress', JSON.stringify(P)); autoFile(); }, 700); }
const saveM = () => { local.set('rl1m', M); clearTimeout(saveM.t); saveM.t = setTimeout(() => idb.set('mock', M ? JSON.stringify(M) : undefined), 1500); };
const refresh = () => { if (!busy) route(true); };
async function loadCopies() {
  const before = JSON.stringify(P), a = await idb.get('progress'); try { if (a) P = merge(P, JSON.parse(a)); } catch (e) {}
  if (!M) { const m = await idb.get('mock'); try { if (m && !M) { M = goodMock(JSON.parse(m)); if (M) local.set('rl1m', M); } } catch (e) {} } if (JSON.stringify(P) !== before) { local.set('rl1', P); refresh(); }
  file.handle = await idb.get('file') || null; if (file.handle) { try { file.ok = await file.handle.queryPermission({ mode: 'readwrite' }) === 'granted'; } catch (e) { file.handle = null; } refresh(); }
}
addEventListener('storage', e => { if (e.key === 'gate-rl1' && e.newValue) { try { P = merge(P, JSON.parse(e.newValue)); paintTime(); } catch (x) {} } });

/* ---- the progress file: survives clearing cookies and site data, and moves to another device ---- */
const file = { handle: null, ok: false, can: typeof showSaveFilePicker === 'function' && self === top }, APPID = 'rank-1-prep-gate';
const FILE = 'gate-cse-progress.json', fileText = () => JSON.stringify({ app: APPID, version: 1, saved: new Date().toISOString(), progress: P, mock: M });
const fileDone = () => local.set('rl1f', { d: Date.now(), n: P.n });
function saveFile() { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([fileText()], { type: 'application/json' })); a.download = FILE; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); fileDone(); }
async function writeHandle() { const w = await file.handle.createWritable(); await w.write(fileText()); await w.close(); fileDone(); }
async function autoFile() { if (file.handle && file.ok) try { await writeHandle(); } catch (e) { file.ok = false; } }
async function chooseAuto() { file.handle = file.handle || await showSaveFilePicker({ suggestedName: FILE, types: [{ description: 'Progress file', accept: { 'application/json': ['.json'] } }] }); file.ok = await file.handle.requestPermission({ mode: 'readwrite' }) === 'granted'; if (!file.ok) return; try { const old = JSON.parse(await (await file.handle.getFile()).text()); if (old?.app === APPID) P = merge(P, old.progress); } catch (e) {} await idb.set('file', file.handle); save(); await writeHandle(); }
async function stopAuto() { file.handle = null; file.ok = false; await idb.set('file', undefined); }
function restore(text) { let d; try { d = JSON.parse(text); } catch (e) { throw Error('That file is not a progress file.'); } if (d?.app === 'rank-1-prep') throw Error('That is a progress file of the RBI pages. Use one from the GATE pages here.'); if (!d || d.app !== APPID || !d.progress) throw Error('That file is not a progress file from this site.'); P = merge(P, d.progress); if (!M) { M = goodMock(d.mock); if (M) saveM(); } save(); }
const keepStorage = () => { try { navigator.storage?.persist?.(); } catch (e) {} };

const miss = (k, on) => { if (on || Object.hasOwn(P.mist, k)) P.mist[k] = [on ? 1 : 0, Date.now()]; }, openMistakes = () => Object.keys(P.mist).filter(k => P.mist[k][0]);
const cleared = t => (P.lv[t] || [])[1], gold = t => (P.lv[t] || [])[2];
