/* Puzzle rules shared by the generator and the page: layouts, clue wording, clue checking.
   Entities: p0..pn people (or boxes), a0..an their second detail, b0..bn a third one, f0..fn facing, t row length.
   Layouts: row, rowf (mixed facing), vac (row with empty seats), para, ring, ringm (mixed facing), sq, tri (9 seats),
   floor, box, flat (2 flats a floor), flat3 (3 flats a floor), day, mon, md, year, group, unc.
   State S maps entity -> seat index (people, details), 1/-1 (facing), count (t). Clue = [kind, x, y, n]. */
(function (root) {
'use strict';
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August'], DAY = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const is31 = m => !['February', 'April', 'June', 'September', 'November'].includes(m);
const NUM = ['No', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'], TH = ['', 'immediate', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth'];
const cap = s => s[0].toUpperCase() + s.slice(1);
const num = e => +e.slice(1);
const det = (P, e) => e[0] === 'b' ? P.bt : P.at, wide = P => P.L === 'flat3' ? 3 : 2;   // wide: flats on one floor
/* +1 if this person's right hand points to a higher seat index, -1 if lower, undefined if facing unknown */
function rdir(P, S, e) {
  const L = P.L;
  if (L === 'row' || L === 'unc' || L === 'vac') return 1;
  if (L === 'rowf') { const w = who(P, S, e); return w === undefined ? undefined : S['f' + w]; }              // 1 north, -1 south
  if (L === 'para') return S[e] === undefined ? undefined : S[e] < P.n / 2 ? -1 : 1;
  if (L === 'ring') return -1;
  if (L === 'ringm') { const w = who(P, S, e); return w === undefined ? undefined : -S['f' + w] || undefined; }  // 1 centre, -1 outside
  if (L === 'sq') return S[e] === undefined ? undefined : S[e] % 2 ? 1 : -1;
  if (L === 'tri') return S[e] === undefined ? undefined : S[e] % 3 ? 1 : -1;
}
/* which person is this entity (a detail is tied to whoever shares its seat) */
function who(P, S, e) { if (e[0] === 'p') return num(e); if (S[e] === undefined) return; for (let i = 0; i < P.names.length; i++) if (S['p' + i] === S[e]) return i; }
const RING = { ring: 1, ringm: 1, sq: 1, tri: 1 };
/* true / false / null (not decidable yet) */
function ev(P, c, S) {
  const [k, x, y, n] = c, L = P.L, N = P.n, X = S[x], Y = S[y], W = wide(P);
  if (L === 'group') {
    const g = e => e[0] === 'p' ? S[e] : S[e] === undefined ? undefined : S['p' + S[e]], gx = g(x), gy = y !== undefined && typeof y === 'string' ? g(y) : undefined;
    if (k === 'G') return gx === undefined ? null : gx === n;
    if (k === 'NG') return gx === undefined ? null : gx !== n;
    if (k === 'S' || k === 'NS') { const w = x[0] === 'p' ? num(x) : X; return Y === undefined || w === undefined ? null : (Y === w) === (k === 'S'); }
    if (gx === undefined || gy === undefined) return null;
    if (k === 'T') return gx === gy; if (k === 'NT') return gx !== gy;
    if (k === 'ON') { if (gx !== gy) return false; let c2 = 0, u = 0; for (let i = 0; i < P.names.length; i++) { const v = S['p' + i]; if (v === undefined) u++; else if (v === gx) c2++; } return c2 > 2 ? false : u ? null : c2 === 2; }
  }
  if (k === 'SF' || k === 'OF' || k === 'FD') { const a = who(P, S, x), fa = a === undefined ? undefined : S['f' + a]; if (fa === undefined) return null; if (k === 'FD') return fa === n; const b = who(P, S, y), fb = b === undefined ? undefined : S['f' + b]; return fb === undefined ? null : (fa === fb) === (k === 'SF'); }
  if (k === 'EQ') { const [u, v] = n; if ([X, Y, S[u], S[v]].includes(undefined)) return null; return Math.abs(X - Y) === Math.abs(S[u] - S[v]); }
  if (k === 'MX') return S.t === undefined ? null : S.t <= n;
  if (X === undefined) return null;
  if (typeof y === 'string' && Y === undefined) return null;
  const T = L === 'unc' ? S.t : N, h = N / 2, fl = v => Math.floor(v / W);
  switch (k) {
    case 'S': return X === Y; case 'NS': return X !== Y; case 'A': return X === n; case 'NA': return X !== n;
    case 'R': case 'L': { const d = rdir(P, S, y); if (d === undefined) return null; const z = Y + n * (k === 'R' ? d : -d); if (RING[L]) return ((z - X) % N + N) % N === 0; if (L === 'para') return z === X && (X < h) === (Y < h); return z === X; }
    case 'BR': { const d = rdir(P, S, x); return d === undefined ? null : (((X + (n + 1) * d - Y) % N) + N) % N === 0; }
    case 'B': if (L === 'para' && (X < h) !== (Y < h)) return false; return Math.abs(X - Y) === n + 1;
    case 'N': case 'NN': { let a = Math.abs(X - Y); if (RING[L]) a = Math.min(a, N - a); let r = a === 1; if (L === 'para' && (X < h) !== (Y < h)) r = false; return r === (k === 'N'); }
    case 'O': return Math.abs(X - Y) === h;                     // opposite, for rings and for two facing rows
    case 'NF': return (X < h) !== (Y < h) && Math.abs(X % h - Y % h) === 1;
    case 'E': if (T === undefined) return X === 0 ? true : null; if (L === 'para') return X % h === 0 || X % h === h - 1; return X === 0 || X === T - 1;
    case 'GT': return X > Y; case 'GN': return X - Y === n; case 'C': return T === undefined ? null : T - 1 - X === Y;   // as many above x as below y
    case 'EV': return (P.val ? P.val[X] : X + 1) % 2 === 0; case 'OD': return (P.val ? P.val[X] : X + 1) % 2 === 1;
    case 'CO': return X % (L === 'tri' ? 3 : 2) === 0; case 'MI': return X % (L === 'tri' ? 3 : 2) !== 0;
    case 'VR': case 'VL': { const z = X + (k === 'VR' ? 1 : -1); if (z < 0 || z >= N) return false; let open = false; for (let i = 0; i < P.names.length; i++) { const v = S['p' + i]; if (v === z) return false; if (v === undefined) open = true; } return open ? null : true; }
    case 'M31': return is31(P.seat[X].split(' ')[0]) === !!n;
    case 'SM': return fl(X) === fl(Y); case 'NSM': return fl(X) !== fl(Y); case 'DT': return X % W === n; case 'NDT': return X % W !== n;
    case 'EW': return fl(X) === fl(Y) && X - Y === 1; case 'SL': return X !== Y && X % W === Y % W; case 'FA': return fl(X) === n; case 'FGT': return fl(X) > fl(Y);
    case 'FU': return fl(X) - fl(Y) === n; case 'FB': return Math.abs(fl(X) - fl(Y)) === n + 1; case 'FD1': return X - Y === W; case 'FE': return (fl(X) + 1) % 2 === n;
    case 'AD': return P.val[Y] - P.val[X] === n; case 'AM': return (2026 - P.val[X]) % n === 0;
    case 'EL': return X === n - 1; case 'ER': return T === undefined ? null : T - X === n;
  }
}
/* entities a clue needs */
function deps(P, c) {
  const [k, x, y, n] = c, out = [x]; if (k === 'MX') return ['t']; if (typeof y === 'string') out.push(y); if (k === 'EQ') out.push(...n); if (['ER', 'C'].includes(k) && P.L === 'unc') out.push('t');
  return out;
}
/* ---- wording ---- */
const ref = (P, e) => P.say && P.say[e] || (e[0] === 'p' ? P.names[num(e)] : det(P, e).ph + ' ' + det(P, e).v[num(e)]);
const people = (P, n) => `${cap(NUM[n])} ${P.thing[n === 1 ? 0 : 1]}`;
function text(P, c) {
  const [k, x, y, n] = c, X = cap(ref(P, x)), y_ = typeof y === 'string' ? ref(P, y) : '', L = P.L, V = P.verb, sing = n === 1, flat = L === 'flat' || L === 'flat3';
  const F = L === 'floor', D = L === 'day' || L === 'mon' || L === 'md';
  switch (k) {
    case 'S': return `${X} ${det(P, y).is} ${det(P, y).v[num(y)]}.`; case 'NS': return `${X} ${det(P, y).not} ${det(P, y).v[num(y)]}.`;
    case 'G': return `${X} works in ${P.seat[n]}.`; case 'NG': return `${X} does not work in ${P.seat[n]}.`; case 'T': return `${X} and ${y_} work in the same department.`; case 'NT': return `${X} and ${y_} work in different departments.`; case 'ON': return `${X} works only with ${y_}.`;
    case 'A': return L === 'box' ? (n ? `Only ${NUM[n]} box${n > 1 ? 'es are' : ' is'} kept below ${ref(P, x)}.` : `${X} is kept at the bottom.`) : F ? `${X} lives on floor ${n + 1}.` : `${X} ${V} ${L === 'day' ? 'on' : 'in'} ${P.seat[n]}.`;
    case 'NA': return F ? `${X} does not live on floor ${n + 1}.` : `${X} does not ${P.base} ${L === 'day' ? 'on' : 'in'} ${P.seat[n]}.`;
    case 'R': case 'L': { const s = k === 'R' ? 'right' : 'left'; return n === 1 ? `${X} sits to the immediate ${s} of ${y_}.` : `${X} sits ${TH[n]} to the ${s} of ${y_}.`; }
    case 'BR': return `${people(P, n)} sit${sing ? 's' : ''} between ${ref(P, x)} and ${y_}, counting from the right of ${ref(P, x)}.`;
    case 'B': if (L === 'vac') return `Exactly ${NUM[n]} seat${sing ? ' lies' : 's lie'} between ${ref(P, x)} and ${y_}.`; return `${n === 1 ? 'Only one ' + P.thing[0] : people(P, n)} ${{ box: sing ? 'is kept' : 'are kept', floor: sing ? 'lives' : 'live', year: sing ? 'was born' : 'were born' }[L] || (D ? (sing ? V : P.base) : sing ? 'sits' : 'sit')} between ${ref(P, x)} and ${y_}.`;
    case 'N': return `${X} is an immediate neighbour of ${y_}.`; case 'NN': return `${X} is not an immediate neighbour of ${y_}.`;
    case 'O': return L === 'para' ? `${X} faces ${y_}.` : `${X} sits exactly opposite ${y_}.`; case 'NF': return `${X} is an immediate neighbour of the one who faces ${y_}.`;
    case 'E': return `${X} sits at an extreme end.`;
    case 'GT': return { row: `${X} sits somewhere to the right of ${y_}.`, vac: `${X} sits somewhere to the right of ${y_}.`, floor: `${X} lives somewhere above ${y_}.`, box: `${X} is kept somewhere above ${y_}.`, year: `${X} is younger than ${y_}.` }[L] || `${X} ${V} after ${y_}.`;
    case 'GN': return { floor: n === 1 ? `${X} lives immediately above ${y_}.` : `${X} lives above ${y_} with exactly ${NUM[n - 1]} ${P.thing[n === 2 ? 0 : 1]} living between them.`, box: n === 1 ? `${X} is kept immediately above ${y_}.` : `${X} is kept above ${y_} with exactly ${NUM[n - 1]} ${P.thing[n === 2 ? 0 : 1]} between them.` }[L] || (n === 1 ? `${X} ${V} immediately after ${y_}.` : `${X} ${V} after ${y_} with exactly ${NUM[n - 1]} ${P.thing[n === 2 ? 0 : 1]} between them.`);
    case 'C': return { row: `As many people sit to the right of ${ref(P, x)} as to the left of ${y_}.`, unc: `As many people sit to the right of ${ref(P, x)} as to the left of ${y_}.`, floor: `As many people live above ${ref(P, x)} as below ${y_}.`, box: `As many boxes are kept above ${ref(P, x)} as below ${y_}.`, year: `As many people are younger than ${ref(P, x)} as are older than ${y_}.` }[L] || `As many people ${P.base} after ${ref(P, x)} as before ${y_}.`;
    case 'EV': case 'OD': { const w = k === 'EV' ? 'even' : 'odd'; return L === 'year' ? `${X} was born in an ${w}-numbered year.` : `${X} lives on an ${w}-numbered floor.`; }
    case 'CO': return `${X} sits at a corner.`; case 'MI': return L === 'tri' ? `${X} does not sit at a corner.` : `${X} sits at the middle of a side.`;
    case 'VR': return `The seat to the immediate right of ${ref(P, x)} is vacant.`; case 'VL': return `The seat to the immediate left of ${ref(P, x)} is vacant.`;
    case 'M31': return `${X} ${V} in a month with ${n ? 31 : 'fewer than 31'} days.`; case 'SM': return `${X} and ${y_} ${flat ? 'live on the same floor' : P.base + ' in the same month'}.`; case 'NSM': return `${X} and ${y_} ${flat ? 'live on different floors' : P.base + ' in different months'}.`; case 'NDT': return `${X} does not live in Flat ${'ABC'[n]}.`;
    case 'EW': return `${X} lives on the same floor as ${y_}, immediately to the east.`; case 'SL': return `${X} and ${y_} live in same-lettered flats.`; case 'FA': return `${X} lives on floor ${n + 1}.`; case 'FGT': return `${X} lives on a higher floor than ${y_}.`;
    case 'DT': return flat ? `${X} lives in Flat ${'ABC'[n]}.` : `${X} ${V} on the ${P.dates[n]}th.`;
    case 'FU': return n === 1 ? `${X} lives on the floor immediately above the floor of ${y_}.` : '';
    case 'FB': return n === 0 ? '' : `Exactly ${NUM[n]} floor${sing ? ' lies' : 's lie'} between the floors of ${ref(P, x)} and ${y_}.`;
    case 'FD1': return `${X} lives immediately above ${y_} in the same-lettered flat.`; case 'FE': return `${X} lives on an ${n ? 'odd' : 'even'}-numbered floor.`;
    case 'AD': return `${X} is ${n} year${sing ? '' : 's'} older than ${y_}.`; case 'AM': return `The age of ${ref(P, x)} is a multiple of ${n}.`;
    case 'EL': return `${X} sits ${n === 1 ? 'at the left end' : TH[n] + ' from the left end'}.`; case 'ER': return `${X} sits ${n === 1 ? 'at the right end' : TH[n] + ' from the right end'}.`;
    case 'EQ': return `As many people sit between ${ref(P, x)} and ${y_} as between ${ref(P, n[0])} and ${ref(P, n[1])}.`; case 'MX': return `Not more than ${n} people sit in the row.`;
    case 'SF': return `${X} and ${y_} face the same direction.`; case 'OF': return `${X} and ${y_} face opposite directions.`;
    case 'FD': return L === 'rowf' ? `${X} faces ${n > 0 ? 'north' : 'south'}.` : `${X} faces ${n > 0 ? 'the centre' : 'outside'}.`;
  }
}
const api = { det, wide, num, ev, deps, text, ref, rdir, who, MON, DAY, NUM, TH, cap, RING, is31 };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.B = api;
})(this);
