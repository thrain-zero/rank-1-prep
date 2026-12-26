/* The English engine. The questions are written by hand in data/en-*.js; this file turns one written item into several kinds of question.
   One question: { t: stop, l: level, s: what is above the question, q: the question, o: five choices, a: index of the right one, e: why }.
   En.one(stop, id, seed) builds a single question, En.set(stop, id, seed) all the questions on one passage. An id is the number of the written item plus letters for the kind;
   the seed only orders the choices and picks among written ones, so the same id and seed always give the same question. */
{
const D = window.EN, F = 5, rows = s => s.trim().split('\n').map(x => x.split('|')), sp = s => s.split(';;'), CAP = s => s[0].toUpperCase() + s.slice(1), low = s => s[0].toLowerCase() + s.slice(1);
function rng(n) { let a = n >>> 0; const f = () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; f(); return f; }
const mixUp = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (r, a) => a[Math.floor(r() * a.length)], RN = ['I', 'II', 'III'], b = x => `<b>${x}</b>`, star = (s, f = b) => s.replace(/\*([^*]+)\*/g, (m, x) => f(x)), bare = s => s.replace(/\*/g, ''), GAP = '<span class="gap">______</span>';
const say = s => `<p class="st">${s}</p>`, list = (a, lab) => `<ol class="ab">${a.map((x, i) => `<li><i>${lab[i]}</i><span>${x}</span></li>`).join('')}</ol>`, why = (...a) => a.filter(Boolean).map(x => `<p>${x}</p>`).join('');
/* right answer first, then four wrong ones; the seed shuffles them. Fixed: choices that keep their place, such as "No error" */
const opts = (r, right, wrong, last) => { const o = mixUp(r, last !== undefined && right !== last ? [right, ...wrong.filter(x => x !== last)] : [right, ...wrong].filter(x => x !== last)); if (last !== undefined) o.push(last); return { o, a: o.indexOf(right) }; };
/* "Only I and III": some of three sentences are right */
const subset = f => { const k = f.map((x, i) => x ? RN[i] : '').filter(Boolean); return k.length === 3 ? 'I, II and III' : 'Only ' + k.join(' and '); };
function combo(r, flags) { const right = subset(flags), all = [1, 2, 3, 4, 5, 6, 7].map(n => subset([n & 1, n & 2, n & 4])).filter(x => x !== right), o = [right, ...mixUp(r, all).slice(0, 4)].sort((x, y) => x.length - y.length || (x < y ? -1 : 1)); return { o, a: o.indexOf(right) }; }

const V = rows(D.VOCAB), LK = rows(D.LOOK), ID = rows(D.IDIOM), PH = rows(D.PHRASAL), US = rows(D.USAGE), SW = rows(D.SWAP), F1 = rows(D.FILL), F2 = rows(D.FILL2), LN = rows(D.LINK), ST = rows(D.START), OR = rows(D.ORDER), PA = rows(D.PARA), OD = rows(D.ODD), TH = rows(D.THEME), CL = rows(D.CLOZE);
const NOT = Object.fromEntries(D.CLASH.split(';').map(x => { const [a, c] = x.split(':'); return [a, c.split(',')]; })), pairs = s => s.split(';').map(x => x.split('~')), hit = (P, x, y) => P.some(([a, c]) => x.startsWith(a) && y.startsWith(c) || y.startsWith(a) && x.startsWith(c)), IDNO = pairs(D.IDNO), PHNO = pairs(D.PHNO);

/* ---- grammar ---- */
const SLOT = /\[([^\]]+)\]/g, slots = s => [...s.matchAll(SLOT)].map(m => m[1].split('|')), put = (s, f) => { let n = -1; return s.replace(SLOT, (m, x) => { n++; return f(x.split('|'), n); }).replace(/ {2,}/g, ' '); }, join = s => CAP(s.replace(/ \/ /g, ' ').replace(/ ([,.?;])/g, '$1').trim());
const fix = (s, n) => { const x = slots(s)[n], w = x[1]; return x[0] ? (w ? `Use “${x[0]}”, not “${w}”.` : `“${x[0]}” is missing.`) : `Leave out “${w}”.`; };
function grammar(t, id, r) {
  const A = D.G[t];
  if (id[0] === 'w') {                                       // three sentences, each right or wrong
    const l = +id[1], own = mixUp(r, A.map((x, i) => i).filter(i => A[i][0] === l)).slice(0, 3), f = own.map(() => r() < .55); if (!f.some(Boolean)) f[Math.floor(r() * 3)] = true; if (f.every(Boolean) && r() < .6) f[Math.floor(r() * 3)] = false;
    const at = own.map(i => Math.floor(r() * slots(A[i][1]).length)), text = own.map((i, k) => join(put(A[i][1], (x, n) => !f[k] && n === at[k] ? x[1] : x[0]))), C = combo(r, f);
    return { l, s: list(text, RN), q: 'Which of these sentences are correct?', ...C, e: f.every(Boolean) ? why('All three sentences are correct.') : why(...own.map((i, k) => f[k] ? '' : `${b(RN[k])} is wrong. ${fix(A[i][1], at[k])} ${A[i][2 + at[k]]}`)) };
  }
  const i = parseInt(id, 10), z = id.slice(-1), [l, s, ...W] = A[i], n = z.charCodeAt(0) - 97;
  if (z >= 'A' && z <= 'Z') { const k = z.charCodeAt(0) - 65, x = slots(s)[k]; return { l, s: say(join(put(s, (y, j) => j === k ? GAP : y[0]))), q: 'Which form fits the blank?', ...opts(r, x[0], x.slice(1)), e: why(join(put(s, (y, j) => j === k ? b(y[0]) : y[0])), W[k]) }; }
  const none = z === 'z', text = put(s, (x, j) => j === n && !none ? x[1] : x[0]), part = text.split(' / ').map(x => x.trim()), at = none ? 4 : s.split(' / ').findIndex((x, k, a) => slots(a.slice(0, k + 1).join(' / ')).length > n);
  return { l, s: '', q: 'Which part of the sentence has an error?', o: [...part, 'No error'], a: at, e: none ? why('The sentence is correct.', W.join(' ')) : why(fix(s, n) + ' ' + W[n], b('Correct: ') + join(put(s, x => x[0]))) };
}
const NC = 'No change';
function phrases(id, r) {
  const [l, s, w] = D.G.phrases[parseInt(id, 10)], x = slots(s)[0], k = id.slice(-1).charCodeAt(0) - 97, text = join(put(s, () => b(x[k]))), C = k ? opts(r, x[0], [...x.slice(1).filter((_, j) => j + 1 !== k), NC], NC) : opts(r, NC, x.slice(1), NC);
  return { l, s: say(text), q: 'What should replace the words in bold?', ...C, e: why(k ? join(put(s, () => b(x[0]))) : 'The words in bold are already correct.', w) };
}

/* ---- words ---- */
const wrongWords = (r, i, take) => { const x = V[i], bad = new Set([x[1], x[5], x[6], ...(NOT[x[1]] || [])]), at = d => V.filter(y => y[2] === x[2] && y[7] !== x[7] && Math.abs(y[0] - x[0]) <= d && !(NOT[x[1]] || []).includes(y[1])).flatMap(take).filter(w => !bad.has(w)); let p = at(0); for (let d = 1; p.length < 6 && d < 3; d++) p = at(d); return [...new Set(mixUp(r, p))]; };
function vocab(id, r) {
  const i = parseInt(id, 10), [l, w, , mean, s, near, opp] = V[i], z = id.slice(-1), e = why(`${b(CAP(w))}: ${mean}. Nearest: ${near}. Opposite: ${opp}.`);
  if (z === 'm') return { l: +l, s: '', q: `Which word means “${mean}”?`, ...opts(r, w, wrongWords(r, i, y => [y[1]]).slice(0, 4)), e };
  const [right, trap] = z === 's' ? [near, opp] : [opp, near], R = wrongWords(r, i, y => [y[5], y[6]]);
  return { l: +l, s: say(star(s)), q: `Which word is ${z === 's' ? 'nearest' : 'opposite'} in meaning to the word in bold?`, ...opts(r, right, [trap, ...R.slice(0, 3)]), e };
}
const inStar = s => s.match(/\*([^*]+)\*/)[1], swapStar = (s, w) => s.replace(/\*[^*]+\*/, '*' + (/^\*/.test(s) ? CAP(w) : low(w)) + '*');
function lookalike(id, r) {
  const i = parseInt(id, 10), [l, A, sa, B, sb, diff] = LK[i], z = id.slice(-1), a = low(inStar(sa)), c = low(inStar(sb)), good = [star(sa), star(sb)];
  if (z === 'p') { const P = (x, y) => `${x}, ${y}`; return { l: +l, s: list([sa, sb].map(s => s.replace(/\*[^*]+\*/, GAP)), RN), q: 'Which words fit the blanks, in this order?', ...opts(r, P(a, c), [P(c, a), P(a, a), P(c, c), 'None of these'], 'None of these'), e: why(diff, good[0] + ' ' + good[1]) }; }
  const own = z === 'a' ? sa : sb, bad = swapStar(own, z === 'a' ? c : a), rest = mixUp(r, LK.map((x, j) => j).filter(j => j !== i && Math.abs(LK[j][0] - l) < 1)).slice(0, 4).map(j => star(LK[j][r() < .5 ? 2 : 4]));
  return { l: +l, s: '', q: 'In which sentence is the word in bold used wrongly?', ...opts(r, star(bad), rest), e: why(diff, b('Correct: ') + star(own)) };
}
function idiom(id, r) {
  const i = parseInt(id, 10), [l, w, mean, good, bad, fam] = ID[i], z = id.slice(-1), others = mixUp(r, ID.filter((y, j) => j !== i && y[0] === l && y[5] !== fam && !hit(IDNO, w, y[1]))), e = why(`${b(CAP(w))}: ${mean}.`);
  if (z === 'm') return { l: +l, s: say(star(good)), q: 'What does the idiom in bold mean?', ...opts(r, CAP(mean), others.slice(0, 4).map(y => CAP(y[2]))), e };
  if (z === 'i') return { l: +l, s: '', q: `Which idiom means “${mean}”?`, ...opts(r, CAP(w), others.slice(0, 4).map(y => CAP(y[1]))), e: e + why(star(good)) };
  return { l: +l, s: '', q: 'In which sentence is the idiom used wrongly?', ...opts(r, star(bad), others.slice(0, 4).map(y => star(y[3]))), e: e + why('That does not fit the rest of the sentence.', b('A right use: ') + star(good)) };
}
function phrasal(id, r) {
  const i = parseInt(id, 10), [l, w, mean, s, wrong] = PH[i], z = id.slice(-1), full = s.replace(/[[\]]/g, ''), others = mixUp(r, PH.filter((y, j) => j !== i && y[0] === l && y[5] !== PH[i][5] && !hit(PHNO, w, y[1]))), e = why(`${b(CAP(w))}: ${mean}.`);
  if (z === 'm') return { l: +l, s: say(star(full)), q: 'What do the words in bold mean?', ...opts(r, mean, others.slice(0, 4).map(y => y[2])), e };
  if (z === 'v') return { l: +l, s: '', q: `Which of these means “${mean}”?`, ...opts(r, w, others.slice(0, 4).map(y => y[1])), e: e + why(star(full)) };
  return { l: +l, s: say(bare(s).replace(/\[[^\]]+\]/, GAP)), q: `Which choice fits the blank, if the sentence is about this idea: “${mean}”?`, ...opts(r, s.match(/\[([^\]]+)\]/)[1], wrong.split(',')), e: e + why(star(full)) };
}
function three(r, z, good, bad) { const n = z === 'a' ? 2 : z === 'b' ? 1 : 3, g = mixUp(r, good).slice(0, n), w = mixUp(r, bad).slice(0, 3 - n), x = mixUp(r, [...g.map(t => [t, true]), ...w.map(t => [t, false])]); return { x, ...combo(r, x.map(y => y[1])) }; }
function usage(id, r) { const [l, w, g, bad, mean] = US[parseInt(id, 10)], { x, o, a } = three(r, id.slice(-1), sp(g), sp(bad)); return { l: +l, s: list(x.map(y => star(y[0])), RN), q: `In which of these is “${w}” used correctly?`, o, a, e: why(mean, x.every(y => y[1]) ? 'All three uses are right.' : `Wrong: ${x.map((y, i) => y[1] ? '' : RN[i]).filter(Boolean).join(' and ')}.`) }; }
const PR = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]], LET = 'ABCD', pn = ([x, y]) => `${LET[x]} and ${LET[y]}`;
function wordswap(id, r) {
  const [l, s] = SW[parseInt(id, 10)], z = id.slice(-1), w = [...s.matchAll(SLOT)].map(m => m[1]), P = z === 'z' ? null : PR[z.charCodeAt(0) - 97], u = w.slice(); if (P) [u[P[0]], u[P[1]]] = [low(w[P[1]]), low(w[P[0]])]; let n = -1; const show = CAP(s.replace(SLOT, () => { n++; return `<b class="sw">${n === 0 && s[0] === '[' ? CAP(u[n]) : u[n]}<sup>${LET[n]}</sup></b>`; })), full = s.replace(/[[\]]/g, ''), good = P ? pn(P) : 'No change needed', others = mixUp(r, PR.map(pn).filter(x => x !== good)), C = P ? opts(r, good, [...others.slice(0, 3), 'No change needed'], 'No change needed') : opts(r, good, others.slice(0, 4), good);
  return { l: +l, s: say(show), q: 'Which two marked words must change places?', ...C, e: why(P ? `“${CAP(u[P[0]])}” and “${low(u[P[1]])}” do not fit where they stand.` : 'Every word is in its place.', b('Correct: ') + full) };
}

/* ---- sentences ---- */
function fillers(A, q) { return (id, r) => { const [l, s, right, wrong, reason] = A[parseInt(id, 10)]; return { l: +l, s: say(s.replace('___', GAP)), q, ...opts(r, right, wrong.split(',')), e: why(s.replace('___', b(right)), reason) }; }; }
function doublefill(id, r) { const [l, s, P, reason] = F2[parseInt(id, 10)], p = P.split(';'), x = p[0].split(', '); return { l: +l, s: say(s.replace(/___/g, GAP)), q: 'Which pair fits the two blanks?', ...opts(r, p[0], p.slice(1)), e: why(s.replace('___', b(x[0])).replace('___', b(x[1])), reason) }; }
function starters(id, r) { const [l, s1, s2, g, w, reason] = ST[parseInt(id, 10)], { x, o, a } = three(r, id.slice(-1), sp(g), sp(w)); return { l: +l, s: list([s1, s2], ['1', '2']) + '<p>Ways to begin the joined sentence:</p>' + list(x.map(y => y[0]), RN), q: 'Which of these can begin the joined sentence without changing the meaning?', o, a, e: why(reason, x.every(y => y[1]) ? 'All three are right.' : `Wrong: ${x.map((y, i) => y[1] ? '' : RN[i]).filter(Boolean).join(' and ')}.`) }; }
const perms = n => n === 1 ? [[0]] : perms(n - 1).flatMap(p => Array.from({ length: n }, (_, i) => [...p.slice(0, i), n - 1, ...p.slice(i)]));
/* lab[i]: the letter of the i-th part in the right order. Wrong orders keep some of the right neighbours, so that they look possible */
function jumble(r, n, L) { let lab; do lab = mixUp(r, L.split('')); while (lab.join('') === L); const right = lab.join(''), near = p => p.slice(1).filter((x, i) => x === p[i] + 1).length, all = mixUp(r, perms(n).filter(p => p.some((x, i) => x !== i))).sort((x, y) => Math.abs(near(x) - 1.6) - Math.abs(near(y) - 1.6)).slice(0, 9); return { lab, right, wrong: mixUp(r, all).slice(0, 4).map(p => p.map(i => lab[i]).join('')) }; }
function reorder(id, r) { const [l, s, reason] = OR[parseInt(id, 10)], [open, ...p] = s.split(' / '), { lab, right, wrong } = jumble(r, 4, 'PQRS'), show = 'PQRS'.split('').map(x => p[lab.indexOf(x)]); return { l: +l, s: `<p class="st">${open} …</p>` + list(show, 'PQRS'), q: 'Which order of the parts completes the sentence?', ...opts(r, right, wrong), e: why([open, ...p].join(' ').replace(/([^.?])$/, '$1.'), reason) }; }
function parajumble(id, r) {
  const [l, s, reason] = PA[parseInt(id, 10)], p = sp(s), z = id.slice(-1), { lab, right, wrong } = jumble(r, 5, 'ABCDE'), show = 'ABCDE'.split('').map(x => p[lab.indexOf(x)]), e = why(`${b('Right order: ' + right + '.')} ${reason}`, p.join(' ')), S = list(show, 'ABCDE');
  if (z === 'o') return { l: +l, s: S, q: 'Which order makes a clear paragraph?', ...opts(r, right, wrong), e };
  const k = { f: 0, s: 1, t: 2, u: 3, l: 4 }[z]; return { l: +l, s: S, q: `Put the sentences in order. Which one comes ${['first', 'second', 'third', 'fourth', 'last'][k]}?`, o: 'ABCDE'.split(''), a: 'ABCDE'.indexOf(lab[k]), e };
}
function oddout(id, r) { const [l, s, odd, theme] = OD[parseInt(id, 10)], p = sp(s), k = Math.floor(r() * 5); p.splice(k, 0, odd); return { l: +l, s: list(p, 'ABCDE'), q: 'Four of these sentences make one paragraph. Which one does not belong?', o: 'ABCDE'.split(''), a: k, e: why(`The paragraph is about this: ${low(theme)}`) }; }

/* ---- passages ---- */
function themeQ(id, r) { const [l, p, q, right, wrong, reason] = TH[parseInt(id, 10)]; return { l: +l, s: `<p>${p}</p>`, q, ...opts(r, right, sp(wrong)), e: why(reason) }; }
const psg = (t, p) => `<div class="psg" tabindex="0" role="region" aria-label="Passage: ${t}"><h3>${t}</h3>${p.map(x => `<p>${x}</p>`).join('')}</div>`;
function cloze(id, r) {
  const [l, title, p, W] = CL[parseInt(id, 10)], G = [...p.matchAll(SLOT)].map(m => m[1].split(';')), Y = sp(W), swap = id.slice(-1) === 'r', k = G.map(() => swap ? (r() < .25 ? 0 : 1 + Math.floor(r() * 4)) : 0); if (swap && k.every(x => x)) k[Math.floor(r() * 5)] = 0;
  return G.map((g, i) => { let n = -1; const s = psg(title, [p.replace(SLOT, () => { n++; const x = swap ? `(${n + 1}) ${G[n][k[n]]}` : `(${n + 1}) ____`; return `<b class="bk${n === i ? ' on' : ''}">${x}</b>`; })]), full = b('Right word: ') + g[0] + '. ' + Y[i];
    return { l: +l, s, q: swap ? `Look at word ${i + 1}, “${g[k[i]]}”. What should replace it?` : `Which word fits blank ${i + 1}?`, ...(swap ? k[i] ? opts(r, g[0], [...g.slice(1).filter((_, j) => j + 1 !== k[i]), NC], NC) : opts(r, NC, g.slice(1), NC) : opts(r, g[0], g.slice(1))), e: why(swap && !k[i] ? 'The word is already right. ' + Y[i] : full) }; });
}
const reading = (A, n) => (id, r) => { const x = A[parseInt(id, 10)], s = psg(x.t, x.p), at = x.q.map((_, i) => i), use = n < at.length ? mixUp(r, at).slice(0, n).sort((a, c) => a - c) : at; return use.map(i => { const [q, right, wrong, reason] = x.q[i]; return { l: x.l, s, q, ...opts(r, right, wrong), e: why(reason) }; }); };

/* every stop: n the number of written items, ids(i) the kinds of question made from item i, at(i) its level */
const span = (A, z) => ({ n: A.length, at: i => +A[i][0], ids: i => z.map(x => i + x) }), One = {}, Set5 = {};
for (const t of ['agreement', 'tenses', 'articles', 'prepositions', 'pronouns', 'errors']) One[t] = { n: D.G[t].length, at: i => D.G[t][i][0], ids: i => { const s = slots(D.G[t][i][1]); return [...s.map((_, k) => i + String.fromCharCode(97 + k)), ...(i % 2 ? [] : [i + 'z']), ...s.map((x, k) => x.length === F ? i + String.fromCharCode(65 + k) : '').filter(Boolean)]; }, more: l => ['a', 'b', 'c', 'd'].map(x => 'w' + l + x), make: (id, r) => grammar(t, id, r) };
One.phrases = { ...span(D.G.phrases, ['a', 'b', 'c', 'd', 'e']), make: phrases };
One.vocabulary = { ...span(V, ['s', 'o', 'm']), make: vocab }; One.lookalikes = { ...span(LK, ['a', 'b', 'p']), make: lookalike }; One.idioms = { ...span(ID, ['m', 'i', 'u']), make: idiom }; One.phrasal = { ...span(PH, ['m', 'p', 'v']), make: phrasal };
One.usage = { ...span(US, ['a', 'b', 'c']), make: usage }; One.wordswap = { ...span(SW, []), ids: i => ['a', 'b', 'c', 'd', 'e', 'f', 'z'].map(x => i + x).filter(x => !D.SWNO.includes(x)), make: wordswap };
One.fillers = { ...span(F1, ['f']), make: fillers(F1, 'Which word fits the blank?') }; One.doublefill = { ...span(F2, ['f']), make: doublefill }; One.connectors = { ...span(LN, ['f']), make: fillers(LN, 'Which link fits the blank?') };
One.starters = { ...span(ST, ['a', 'b', 'c']), make: starters }; One.reorder = { ...span(OR, ['o']), make: reorder }; One.parajumble = { ...span(PA, ['o', 'f', 's', 't', 'u', 'l']), make: parajumble }; One.oddout = { ...span(OD, ['o']), make: oddout }; One.theme = { ...span(TH, ['t']), make: themeQ };
const span2 = (A, z) => ({ n: A.length, at: i => A[i].l, ids: i => z.map(x => i + x) });
Set5.cloze = { ...span(CL, ['f', 'r']), k: 5, make: cloze }; Set5.shortread = { ...span2(D.SHORT, ['p']), k: 4, make: reading(D.SHORT, 4) }; Set5.longread = { ...span2(D.LONG, ['p']), k: 5, make: reading(D.LONG, 5) };
const ALL = { ...One, ...Set5 }, items = (t, l) => Array.from({ length: ALL[t].n }, (_, i) => i).filter(i => !l || ALL[t].at(i) === l);
const names = (t, l) => [...items(t, l).flatMap(ALL[t].ids), ...(ALL[t].more ? (l ? [l] : [1, 2, 3]).flatMap(ALL[t].more) : [])], known = (t, id) => names(t).includes(id);
const nice = x => x.replace(/(?<=\w)'/g, '’'), done = (t, q) => ({ t, l: q.l, s: nice(q.s), q: nice(q.q), o: q.o.map(nice), a: q.a, e: nice(q.e) });
const En = window.En = {
  T: One, S: Set5, names, items, base: id => id[0] === 'w' ? id : String(parseInt(id, 10)), size: t => Set5[t].k,
  one(t, id, seed) { if (!known(t, id)) throw Error('No such question'); return done(t, One[t].make(id, rng(seed))); },
  set(t, id, seed) { if (!known(t, id)) throw Error('No such passage'); return Set5[t].make(id, rng(seed)).map(q => done(t, q)); },
  /* the word lists on the Concepts pages: [level, word, meaning, sentence] */
  words: { vocabulary: () => V.map(x => [+x[0], x[1], `${x[3]}. Nearest: ${x[5]}. Opposite: ${x[6]}.`, star(x[4])]), lookalikes: () => LK.map(x => [+x[0], `${x[1]}, ${x[3]}`, x[5], star(x[2]) + ' ' + star(x[4])]), idioms: () => ID.map(x => [+x[0], x[1], x[2] + '.', star(x[3])]), phrasal: () => PH.map(x => [+x[0], x[1], x[2] + '.', star(x[3].replace(/[[\]]/g, ''))]) },
  total: t => names(t).length * (Set5[t]?.k || 1),
};
for (const t in En.words) { const f = En.words[t]; En.words[t] = () => f().map(x => x.map((y, i) => i ? nice(String(y)) : y)); }
}
