/* Progress: P holds everything learned so far, M a mock in progress.
   Four places keep it: localStorage, a second copy in IndexedDB, a file the person saves, and (inside Claude) a private store for the signed-in person. */
const $ = (s, r = document) => r.querySelector(s), app = $('#app'), rnd = () => Math.floor(Math.random() * 4294967295);
const lineOf = t => LINES.find(l => l.stops.includes(t)), ORDER = LINES.flatMap(l => l.stops), isPz = t => lineOf(t).id === 'puzzle', isJ = t => lineOf(t).id === 'judge';
const secOf = t => lineOf(t).sec || 'reasoning', linesOf = s => LINES.filter(l => (l.sec || 'reasoning') === s), orderOf = s => linesOf(s).flatMap(l => l.stops), isQ = t => secOf(t) === 'quant', isE = t => secOf(t) === 'english', isD = t => Object.hasOwn(Q.S, t) || Object.hasOwn(En.S, t); // isD: questions come in sets on the same data or passage
const PZID = Object.fromEntries(PZ.map(p => [p.id, p])), LV = ['Warm-up', 'RBI level', 'Topper'], LVS = ['Get the rule working', 'Exam-style. Clears the stop', 'Harder than most mocks'];
const EXAM = { A: { n: 50, neg: 1 / 3, nt: '⅓', min: 45, sec: 'reasoning', name: 'Reasoning Grade A' }, B: { n: 60, neg: 1 / 4, nt: '¼', min: 45, sec: 'reasoning', name: 'Reasoning Grade B' }, QA: { n: 50, neg: 1 / 3, nt: '⅓', min: 45, sec: 'quant', name: 'Quant Grade A' }, QB: { n: 30, neg: 1 / 4, nt: '¼', min: 25, sec: 'quant', name: 'Quant Grade B' }, EA: { n: 20, neg: 1 / 3, nt: '⅓', min: 15, sec: 'english', name: 'English Grade A' }, EB: { n: 30, neg: 1 / 4, nt: '¼', min: 25, sec: 'english', name: 'English Grade B' } };
const blank = () => ({ lv: {}, seen: {}, mist: {}, mocks: [], n: 0, sets: [], goals: [], days: {} }); // goals and days: js/time.js
const KEY = /^[a-z0-9:.-]{3,60}$/i, KINDS = ['drill', 'pz', 'mist', 'mock', 'mix'], MAXSETS = 60, MAXGOALS = 100, MAXDAYS = 120;

/* One finished set: { d: when, k: kind, t: stop, l: level, x: exam, arr: seconds on the arrangement, rd: seconds reading answers, q: [[key, seconds, picked option or null]] } */
function cleanSet(s) {
  if (!s || !+s.d || !KINDS.includes(s.k) || !Array.isArray(s.q)) return null; const sec = v => Math.min(36000, Math.max(0, Math.round((+v || 0) * 10) / 10));
  const q = s.q.filter(x => Array.isArray(x) && KEY.test(x[0])).slice(0, 100).map(x => [String(x[0]), sec(x[1]), Number.isInteger(x[2]) && x[2] >= 0 && x[2] < 5 ? x[2] : null]); if (!q.length) return null;
  const o = { d: +s.d, k: s.k, q }; if (Object.hasOwn(STOPS, s.t)) o.t = s.t; if ([1, 2, 3].includes(+s.l)) o.l = +s.l; if (Object.hasOwn(EXAM, s.x)) o.x = s.x; if ((s.k === 'drill' || s.k === 'pz') && !(o.t && o.l) || (s.k === 'mock' && !o.x)) return null; if (+s.arr) o.arr = sec(s.arr); if (+s.rd) o.rd = sec(s.rd); if (+s.of > s.q.length) o.of = Math.min(100, Math.floor(+s.of)); return o;
}
const realDay = (k, soon) => { const t = /^20\d\d-\d\d-\d\d$/.test(k) ? Date.parse(k + 'T00:00:00Z') : NaN; return t < soon && new Date(t).toISOString().slice(0, 10) === k; };
function merge(a, b) { // safe in any order: best level wins, newest mistake record wins, sets are joined
  const o = blank(), ob = x => x && typeof x === 'object' ? x : {}, has = Object.hasOwn, soon = Date.now() + 2 * 864e5;
  for (const s of [ob(a), ob(b)]) {
    for (const t in ob(s.lv)) if (has(STOPS, t)) o.lv[t] = [0, 1, 2].map(i => Math.max((o.lv[t] || [0, 0, 0])[i], Number((s.lv[t] || [])[i]) ? 1 : 0));
    for (const k in ob(s.seen)) if (has(PZID, k)) o.seen[k] = Math.max(o.seen[k] || 0, Number(s.seen[k]) || 0);
    for (const k in ob(s.mist)) if (KEY.test(k)) { const v = s.mist[k]; if (Array.isArray(v) && (!has(o.mist, k) || +v[1] > o.mist[k][1])) o.mist[k] = [v[0] ? 1 : 0, +v[1] || 0]; }
    for (const m of Array.isArray(s.mocks) ? s.mocks : []) if (m && +m.d && has(EXAM, m.x) && !o.mocks.some(z => z.d === +m.d)) o.mocks.push({ d: +m.d, x: m.x, s: +m.s || 0, r: +m.r || 0, w: +m.w || 0 });
    for (const x of Array.isArray(s.sets) ? s.sets : []) { const c = cleanSet(x); if (c && !o.sets.some(z => z.d === c.d)) o.sets.push(c); }
    o.n = Math.max(o.n, +s.n || 0);
    for (const g of Array.isArray(s.goals) ? s.goals : []) if (Array.isArray(g) && Number.isInteger(g[0]) && (g[0] === 0 || g[0] >= 5 && g[0] <= 960) && +g[1] > 0 && +g[1] < soon && !o.goals.some(z => z[1] === +g[1])) o.goals.push([g[0], +g[1]]);
    for (const k in ob(s.days)) if (realDay(k, soon)) for (const w in ob(s.days[k])) { const v = Math.min(86400, Math.floor(+s.days[k][w])); if (/^[a-z0-9]{8}$/.test(w) && v > 0) { const y = o.days[k] = o.days[k] || {}; y[w] = Math.max(has(y, w) ? y[w] : 0, v); } }
  }
  const ks = Object.keys(o.mist).sort((x, y) => o.mist[y][1] - o.mist[x][1]); ks.slice(200).forEach(k => delete o.mist[k]); o.mocks.sort((x, y) => x.d - y.d); o.sets.sort((x, y) => x.d - y.d); o.sets = o.sets.slice(-MAXSETS);
  o.goals.sort((x, y) => x[1] - y[1]); o.goals = o.goals.slice(-MAXGOALS); Object.keys(o.days).sort().slice(0, -MAXDAYS).forEach(k => delete o.days[k]); return o;
}
let P = blank(), M = null, busy = false;                    // busy: a set is running, so the page must not redraw
const local = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } } };

/* ---- a question is stored as a short key and rebuilt from it, so a saved mistake is the same question later ----
   g, m: js/engine.js   n, x: js/engine2.js   p: puzzles   c, b: written questions   q, d: js/quant.js and its two companions   e, r: js/english.js */
function fromKey(k) {
  const [z, a, b, c, i] = String(k).split(':'); let q;
  try {
    if (z === 'g') { E.seed(+c); q = E.GEN[a](+b); }
    if (z === 'm') { E.seed(+b); q = E.genMachineSet(+a, 5)[+c]; }
    if (z === 'n') { E.seed(+c); q = E.GEN2[a](+b); }
    if (z === 'x') { E.seed(+b); q = E.machineSet2(+a, 5)[+c]; }
    if (z === 'q') q = Q.one(a, b, +c);
    if (z === 'd') q = Q.set(a, b, +c)[+i];
    if (z === 'e') q = En.one(a, b, +c);
    if (z === 'r') q = En.set(a, b, +c)[+i];
    if (z === 'p') { const p = PZID[a], x = p.qs[+b]; q = { t: p.t, l: p.l, q: x.q, o: x.o, a: x.a, e: '', pz: p }; }
    if (z === 'c') { const x = CRQ.CR[a][+b]; E.seed(+c); q = CRQ.make(a, x, E.shuf); }
    if (z === 'b') { const x = CRQ.POINT[+a]; E.seed(+b); q = CRQ.make('blood', x, E.shuf); }
  } catch (e) { return null; }
  if (q) q.key = k; return q || null;
}
const goodMock = m => m && Object.hasOwn(EXAM, m.x) && Array.isArray(m.k) && m.k.length === EXAM[m.x].n && Array.isArray(m.a) && Array.isArray(m.sp) && Array.isArray(m.f) && Number.isFinite(m.left) && m.k.every(fromKey) ? m : null;
P = merge(P, local.get('rl1')); M = goodMock(local.get('rl1m')); if (M) { M.bd = M.bd || {}; M.i = Math.min(EXAM[M.x].n - 1, Math.max(0, M.i | 0)); }

/* ---- second copy in this browser ---- */
const idb = { open: null, async box(mode) { if (!this.open) this.open = new Promise((ok, no) => { const r = indexedDB.open('rank-1-prep', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); return (await this.open).transaction('kv', mode).objectStore('kv'); }, async get(k) { try { const s = await this.box('readonly'); return await new Promise((ok, no) => { const r = s.get(k); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); } catch (e) { return undefined; } }, async set(k, v) { try { const s = await this.box('readwrite'); await new Promise((ok, no) => { const r = v === undefined ? s.delete(k) : s.put(v, k); r.onsuccess = ok; r.onerror = () => no(r.error); }); return true; } catch (e) { return false; } } };
let account = null, sending = false, again = false;         // account: the signed-in person's own record, inside Claude
async function push() { if (!account || sending) { again = true; return; } sending = true; again = false; try { await account.set(P); } catch (e) {} sending = false; if (again) push(); }
function save() { local.set('rl1', P); clearTimeout(save.t); save.t = setTimeout(() => { idb.set('progress', JSON.stringify(P)); push(); autoFile(); }, 700); }
const saveM = () => { local.set('rl1m', M); clearTimeout(saveM.t); saveM.t = setTimeout(() => idb.set('mock', M ? JSON.stringify(M) : undefined), 1500); };
const refresh = () => { if (!busy) route(true); };
async function loadCopies() {
  const before = JSON.stringify(P), a = await idb.get('progress'); try { if (a) P = merge(P, JSON.parse(a)); } catch (e) {}
  if (!M) { const m = await idb.get('mock'); try { if (m && !M) { M = goodMock(JSON.parse(m)); if (M) local.set('rl1m', M); } } catch (e) {} } if (JSON.stringify(P) !== before) { local.set('rl1', P); refresh(); }
  file.handle = await idb.get('file') || null; if (file.handle) { try { file.ok = await file.handle.queryPermission({ mode: 'readwrite' }) === 'granted'; } catch (e) { file.handle = null; } refresh(); }
  try { const c = window.claude; if (!c?.use) return; c.use('downloads').then(d => { file.saver = d || null; }, () => {}); const [db, us] = await Promise.all([c.use('db'), c.use('user')]); if (!db || !us) return; const id = await us.id(); if (!id) return; const d = db.doc(`data/users/${id}/progress`), s = await d.get(); const old = JSON.stringify(P); if (s.exists) P = merge(P, s.data()); if (s.exists || !s.metadata?.fromCache) { account = d; if (P.n || P.goals.length) save(); } if (JSON.stringify(P) !== old) refresh(); } catch (e) {}
}
addEventListener('storage', e => { if (e.key === 'rl1' && e.newValue) { try { P = merge(P, JSON.parse(e.newValue)); paintTime(); } catch (x) {} } });

/* ---- the progress file: survives clearing cookies and site data, and moves to another device ---- */
const file = { handle: null, ok: false, saver: null, can: typeof showSaveFilePicker === 'function' && self === top };
const FILE = 'rank-1-prep-progress.json', fileText = () => JSON.stringify({ app: 'rank-1-prep', version: 1, saved: new Date().toISOString(), progress: P, mock: M });
const fileDone = () => local.set('rl1f', { d: Date.now(), n: P.n });
async function saveFile() {
  const text = fileText(); if (file.saver) { await file.saver.save({ filename: FILE, data: text }); fileDone(); return; }
  if (window.claude?.use) throw Error('Saving a file is not available in this view.');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = FILE; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); fileDone();
}
async function writeHandle() { const w = await file.handle.createWritable(); await w.write(fileText()); await w.close(); fileDone(); }
async function autoFile() { if (file.handle && file.ok) try { await writeHandle(); } catch (e) { file.ok = false; } }
async function chooseAuto() { file.handle = file.handle || await showSaveFilePicker({ suggestedName: FILE, types: [{ description: 'Progress file', accept: { 'application/json': ['.json'] } }] }); file.ok = await file.handle.requestPermission({ mode: 'readwrite' }) === 'granted'; if (!file.ok) return; try { const old = JSON.parse(await (await file.handle.getFile()).text()); if (old?.app === 'rank-1-prep') P = merge(P, old.progress); } catch (e) {} await idb.set('file', file.handle); save(); await writeHandle(); }
async function stopAuto() { file.handle = null; file.ok = false; await idb.set('file', undefined); }
function restore(text) { let d; try { d = JSON.parse(text); } catch (e) { throw Error('That file is not a progress file.'); } if (!d || d.app !== 'rank-1-prep' || !d.progress) throw Error('That file is not a progress file from this site.'); P = merge(P, d.progress); if (!M) { M = goodMock(d.mock); if (M) { M.bd = M.bd || {}; saveM(); } } save(); }
const keepStorage = () => { try { navigator.storage?.persist?.(); } catch (e) {} };

const miss = (k, on) => { if (on || Object.hasOwn(P.mist, k)) P.mist[k] = [on ? 1 : 0, Date.now()]; }, openMistakes = () => Object.keys(P.mist).filter(k => P.mist[k][0]);
const cleared = t => (P.lv[t] || [])[1], gold = t => (P.lv[t] || [])[2];
