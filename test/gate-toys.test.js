/* The play models of the GATE section: every one runs with many inputs, and its result is worked out a second way.
   Models that show C code are also compiled and compared with a real run. */
const test = require('node:test'), assert = require('node:assert'), path = require('path'), { gcc, check } = require('./gcc.js');
const G = path.join(__dirname, '..', 'gate-cse'), K = require(path.join(G, 'js/core.js')), S = require(path.join(G, 'js/toys.js')), { STOPS } = require(path.join(G, 'data/stops.js')), { PLAY, FORM, TOY } = S;
const N = +process.env.ROUNDS || 60, R = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), kinds = t => (FORM[t].find(f => f.id === 'w') || { o: [0] }).o.length;
const rnd = (t, w) => { const V = { w }; for (const f of FORM[t]) if (f.id !== 'w') V[f.id] = f.k === 'chips' ? R(0, f.o.length - 1) : f.k === 'range' || f.k === 'num' ? R(f.min ?? 0, f.max ?? 99) : f.k === 'nums' ? Array.from({ length: R(f.min, f.max) }, () => R(Math.max(f.lo, -40), Math.min(f.hi, 60))) : f.k === 'word' ? Array.from({ length: R(1, f.max) }, () => 'ABCDE'[R(0, 4)]).join('') : f.v[w]; return V; };
const asc = a => a.slice().sort((x, y) => x - y), sum = a => a.reduce((x, y) => x + y, 0), uniq = a => [...new Set(a)];
const ino = t => t ? [...ino(t.l), t.v, ...ino(t.r)] : [], pre = t => t ? [t.v, ...pre(t.l), ...pre(t.r)] : [], post = t => t ? [...post(t.l), ...post(t.r), t.v] : [], h = t => t ? 1 + Math.max(h(t.l), h(t.r)) : 0, bal = t => !t || (Math.abs(h(t.l) - h(t.r)) < 2 && bal(t.l) && bal(t.r)), bst = (a, t = null) => { for (const k of a) { const put = x => { if (!x) return { v: k, l: null, r: null }; k < x.v ? x.l = put(x.l) : x.r = put(x.r); return x; }; t = put(t); } return t; };
const heapOK = a => a.every((x, i) => !i || a[(i - 1) >> 1] >= x);

/* the second way. V: the values, r: what the model says */
const lcs = (s, t) => !s || !t ? 0 : s[0] === t[0] ? 1 + lcs(s.slice(1), t.slice(1)) : Math.max(lcs(s.slice(1), t), lcs(s, t.slice(1))), ed = (s, t) => !s ? t.length : !t ? s.length : s[0] === t[0] ? ed(s.slice(1), t.slice(1)) : 1 + Math.min(ed(s.slice(1), t), ed(s, t.slice(1)), ed(s.slice(1), t.slice(1)));
const OK = {
  stack: () => true,
  list: (V, r) => V.w === 0 ? r.out === V.a.slice().reverse().join(' ') : V.w === 1 ? r.out.split(' ').length === V.a.length + 1 && r.out.replace('99 ', '').replace(/ 99$/, '') === V.a.filter(x => x !== 99).join(' ') : r.out === V.a[Math.ceil(V.a.length / 2) - 1],
  tree: (V, r) => r.out === (V.w === 0 ? pre(r.tree) : V.w === 1 ? ino(r.tree) : V.w === 2 ? post(r.tree) : 'ABCDEFGHI'.slice(0, V.n).split('')).join(' ') && pre(r.tree).length === V.n,
  bst: (V, r) => { const a = uniq(V.a); return ino(r.tree).join() === asc(a).join() && (V.w ? bal(r.tree) : K.treeText(bst(a)) === r.out); },
  heap: (V, r) => { const o = r.out.split(' ').map(Number); return asc(o).join() === asc(V.a).join() && (V.w === 2 ? o.join() === asc(V.a).reverse().join() : heapOK(o)); },
  hash: (V, r) => { const a = uniq(V.a); if (V.w === 3) { const C = Array.from({ length: 7 }, () => []); a.forEach(k => C[k % 7].unshift(k)); return C.map(x => x.join('>')).join('|') === r.out; } const T = Array(7).fill('-'); for (const k of a) for (let i = 0; i < 7; i++) { const j = (k + [i, i * i, i * (1 + k % 5)][V.w]) % 7; if (T[j] === '-') { T[j] = k; break; } } return T.join(' ') === r.out; },
  search: (V, r) => r.out === -1 ? !V.a.includes(V.x) : asc(V.a)[r.out] === V.x,
  sort: (V, r) => { const o = r.out.split(' ').map(Number); if (V.w === 3) return o[r.at] === r.p && r.p === V.a.at(-1) && o.slice(0, r.at).every(x => x < r.p) && o.slice(r.at).every(x => x >= r.p) && asc(o).join() === asc(V.a).join(); let inv = 0; V.a.forEach((x, i) => V.a.slice(i).forEach(y => { inv += x > y; })); return o.join() === asc(V.a).join() && (V.w === 1 || V.w === 2 ? r.sw === inv : true) && (V.w === 0 ? r.cmp === V.a.length * (V.a.length - 1) / 2 : true); },
  greedy: (V, r) => { if (V.w === 1) return true; const c = r.codes, L = Object.keys(c); return sum(V.a.map((x, i) => x * c[L.sort()[i]].length)) === r.out && L.every(x => L.every(y => x === y || !c[y].startsWith(c[x]))) && Math.abs(sum(L.map(x => 2 ** -c[x].length)) - 1) < 1e-9; },
  dp: (V, r) => V.w === 0 ? r.out === lcs(V.s, V.t) : V.w === 1 ? r.out === ed(V.s, V.t) : r.out === 10,
  trav: (V, r) => r.out.split(' ').length === new Set(r.out.split(' ')).size,
  mst: (V, r) => r.out === PLAY.mst({ w: 1 - V.w, g: V.g }).out,
  path: (V, r) => { const bf = PLAY.path({ g: V.g, s: 0 }); return r.d['ABCDEF'[V.s]] === 0 && r.d.A === bf.d['ABCDEF'[V.s]]; },
};
test('every stop has a model, and every model runs with many inputs', () => {
  for (const t in STOPS) assert.ok(TOY[t], t); let n = 0;
  for (const t in PLAY) for (let w = 0; w < kinds(t); w++) for (let k = 0; k < N; k++) {
    const V = rnd(t, w); if (t === 'greedy' && w === 1) V.a = [1, ...V.a.slice(1).map(Math.abs)]; if (t === 'greedy') V.a = V.a.map(x => Math.abs(x) || 1); let r; try { r = PLAY[t](JSON.parse(JSON.stringify(V))); } catch (e) { throw Error(`${t} ${w} ${JSON.stringify(V)}: ${e.stack || e}`); }
    const id = `${t} ${w} ${JSON.stringify(V)} -> ${r.out}`; assert.ok(r.frames.length, id); assert.doesNotMatch(JSON.stringify(r.frames), /undefined|NaN|\[object|Infinity/, id); const lines = r.code ? r.code.split('\n').length : 0; r.frames.forEach(f => { assert.ok(f.say && f.h, id); (f.ln || []).forEach(l => assert.ok(l < lines, id + ' line ' + l)); }); if (OK[t]) assert.ok(OK[t](V, r), id); n++;
  }
  assert.ok(n > 1000);
});
test('postfix and infix agree with each other, and wrong input gets a message', () => {
  for (let k = 0; k < N * 5; k++) { const ex = d => d && Math.random() < .8 ? `(${ex(d - 1)}${'+-*'[R(0, 2)]}${ex(d - 1)})` : String(R(1, 9)), s = R(0, 1) ? ex(3) : ex(2) + '+-*'[R(0, 2)] + ex(2), post = PLAY.stack({ w: 1, s }).out, v = PLAY.stack({ w: 0, s: post }); assert.strictEqual(v.out + 0, eval(s) + 0, s + ' = ' + post); }
  for (const s of ['', '1 +', '1 2', '4 0 /', 'x', '1 2 + +']) assert.throws(() => PLAY.stack({ w: 0, s }), e => typeof e === 'string', s); for (const s of ['a+', 'ab', '(a', 'a)', 'a$b', '()', '+a']) assert.throws(() => PLAY.stack({ w: 1, s }), e => typeof e === 'string', s);
  const f = FORM.sort[1]; for (const s of ['', '1', 'a b', '1 2.5', '1 200', '1 2 3 4 5 6 7 8 9 10 11']) assert.throws(() => S.readField(f, s), e => typeof e === 'string', s); assert.deepStrictEqual(S.readField(f, ' 3, 5;7 '), [3, 5, 7]);
});
test('structure sizes agree with the rule', () => { const Z = { char: 1, short: 2, int: 4, double: 8 }, T = Object.keys(Z); for (let k = 0; k < 300; k++) { const M = Array.from({ length: R(1, 8) }, () => T[R(0, 3)]), L = S.layout(M); let at = 0; for (const t of M) { at = Math.ceil(at / Z[t]) * Z[t] + Z[t]; } const big = Math.max(...M.map(t => Z[t])); assert.strictEqual(L.size, Math.ceil(at / big) * big, M.join()); assert.strictEqual(L.by.length, L.size); } });
test('the C code of the models does what the models show', { skip: gcc ? false : 'gcc is not installed' }, async () => {
  const I = '#include <stdio.h>\n#include <string.h>\n#include <stdlib.h>\n', main = (b, p = '') => `${I}${p}\nint main(void) {\n${b}\nreturn 0;\n}`, arr = V => `int a[] = {${V.a.join(', ')}}, n = ${V.a.length}, i, j, t, m, sum, best;\n`, all = 'for (i = 0; i < n; i++) printf("%d ", a[i]);', cut = (c, x = '\n\n') => { const k = c.lastIndexOf(x); return [c.slice(0, k), c.slice(k)]; };
  const node = 'struct node { int val; struct node *next; };', mk = V => `int a[] = {${V.a.join(', ')}}, n = ${V.a.length}, i; struct node s[10], *head = s, *p, *q, *r, *slow, *fast; for (i = 0; i < n; i++) { s[i].val = a[i]; s[i].next = i + 1 < n ? s + i + 1 : NULL; }\n`, walk = '\nfor (p = head; p; p = p->next) printf("%d ", p->val);';
  const wrap = { trace: (c, V) => main(c), ops: (c, V) => main(c + (V.w === 0 ? '\nprintf("%d %d %d %d", a, b, c, r);' : V.w === 1 ? '\nprintf("%d", r);' : '\nprintf("%d", x);')),
    flow: (c, V) => V.w === 2 ? main('int i, j;\n' + c) : main(c), func: (c, V) => { if (V.w === 2) return I + c; const [p, b] = cut(c); return V.w === 1 ? main('int a, b, c;' + b + '\nprintf("%d %d %d", a, b, c);', p) : main(b, p); },
    rec: (c, V) => main(V.w === 0 ? `printf("%d", f(${V.n}));` : V.w === 1 ? `f(${V.n});` : `int r = fib(${V.n}); printf("%d %d", r, calls);`, V.w === 2 ? 'int calls = 0;\n' + c.replace('{', '{ calls++;') : c),
    arr: (c, V) => main(arr(V) + c + (V.w < 2 ? all : V.w === 2 ? 'printf("%d", best);' : '')), str: (c, V) => main(`char s[] = "${V.s}", *p, t; int i, j, length;\n` + c + (V.w === 0 ? 'printf("%d", length);' : V.w === 1 ? '' : 'printf("%s", s);')),
    ptr: (c, V) => { if (V.w === 1 || V.w === 2) { const [p, b] = cut(c, 'int x = 1'); return main(b + '\nprintf("%d %d", x, y);', p); } return main(c + (V.w === 3 ? '\nprintf("%d %d %d %d", u, v, w, z);' : '\nprintf("%d %d", x, y);')); },
    list: (c, V) => main(mk(V) + (V.w === 1 ? `struct node b, *t = &b; p = s + ${Math.floor((V.a.length - 1) / 2)};\n` + c + walk : c + (V.w === 0 ? walk : 'printf("%d", slow->val);')), node),
    search: (c, V) => main(`int a[] = {${asc(V.a).join(', ')}}; printf("%d", find(a, ${V.a.length}, ${V.x}));`, `int find(int *a, int n, int x) { int low, high, mid;\n${c}\n}`) };
  const list = []; for (const t in PLAY) if (PLAY[t](S.start(t)).code) for (let w = 0; w < kinds(t); w++) for (let k = 0; k < 4; k++) { const V = rnd(t, w), r = PLAY[t](JSON.parse(JSON.stringify(V))); assert.ok(wrap[t], 'no C check for ' + t); let out = String(r.out); if (t === 'flow' && w === 2) out = Array.from({ length: V.n }, (_, i) => '*'.repeat(V.n - i)).join('\n'); list.push({ id: `${t} ${w} ${JSON.stringify(V)}`, c: wrap[t](r.code, V), out }); }
  const bad = await check(list); assert.deepStrictEqual(bad.slice(0, 4), [], bad.length + ' wrong'); assert.ok(list.length > 80);
});
