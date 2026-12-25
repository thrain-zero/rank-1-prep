/* Searches every arrangement of every puzzle and checks that only the printed one fits all the clues. */
const test = require('node:test'), assert = require('node:assert'), load = require('./load.js'), B = require('../js/board.js');
const { PZ } = load('data/puzzles.js', 'data/puzzles2.js'), RING = ['ring', 'ringm', 'sq', 'tri'];
function solutions(P, max) {
  const k = P.names.length, ks = [...Array(k).keys()], ents = ks.map(i => 'p' + i); if (P.at) ks.forEach(i => ents.push('a' + i)); if (P.bt) ks.forEach(i => ents.push('b' + i)); if (P.L === 'rowf' || P.L === 'ringm') ks.forEach(i => ents.push('f' + i));
  const uses = P.c.map(c => { const d = new Set(B.deps(P, c)); if (['rowf', 'ringm'].includes(P.L) && 'RLBR'.includes(c[0][0]) && ['R', 'L', 'BR'].includes(c[0])) { const e = c[0] === 'BR' ? c[1] : c[2]; if (e[0] === 'p') d.add('f' + e.slice(1)); } return d; }), out = [], lens = P.L === 'unc' ? [...Array(60).keys()].slice(1) : [0], per = P.L === 'tri' ? 3 : P.L === 'sq' ? 2 : 1;
  const order = [], left = new Set(ents); while (left.size) { let b, bs = -1; for (const e of left) { let s = 0; for (const u of uses) if (u.has(e)) s += [...u].every(x => x === e || !left.has(x)) ? 50 : [...u].some(x => !left.has(x)) ? 5 : 1; if (s > bs) { bs = s; b = e; } } order.push(b); left.delete(b); }
  const at = order.map(e => P.c.filter((c, j) => uses[j].has(e) || ['VR', 'VL', 'ON'].includes(c[0]) || P.L === 'ringm' || P.L === 'rowf')), first = order.findIndex(e => e[0] !== 'f');
  for (const t of lens) { if (P.L === 'unc' && t < k) continue; const S = P.L === 'unc' ? { t } : {}, used = { p: new Set(), a: new Set(), b: new Set() }, N = P.L === 'unc' ? t : P.L === 'group' ? 3 : P.n, h = P.n / 2, size = [0, 0, 0]; if (P.c.some(c => c[0] === 'MX' && t > c[3])) break;
    const go = i => { if (out.length >= max) return; if (i === order.length) { if (P.L === 'group' && size.some(z => z < 2)) return; if (P.c.every(c => B.ev(P, c, S) === true)) out.push({ ...S }); return; }
      const e = order[i], g = P.L === 'group', dom = e[0] === 'f' ? [1, -1] : g && e[0] !== 'p' ? ks : RING.includes(P.L) && i === first ? ks.slice(0, per) : [...Array(N).keys()];
      for (const v of dom) { if (e[0] !== 'f' && !(g && e[0] === 'p') && used[e[0]].has(v)) continue; if (g && e[0] === 'p' && size[v] === 3) continue; if (P.L === 'para' && e[0] === 'p' && (v < h) !== (+e.slice(1) < h)) continue;
        if (e[0] === 'a' || e[0] === 'b') { if (P.L === 'vac' || P.L === 'unc') { if (used.p.size === k && !used.p.has(v)) continue; const o = used[e[0] === 'a' ? 'b' : 'a']; } }
        S[e] = v; if (e[0] !== 'f') used[e[0]].add(v); if (g && e[0] === 'p') size[v]++; const seats = P.L === 'vac' && new Set([...used.p, ...used.a, ...used.b]).size > k; if (!seats && at[i].every(c => B.ev(P, c, S) !== false)) go(i + 1); if (g && e[0] === 'p') { size[v]--; } if (e[0] !== 'f') used[e[0]].delete(v); delete S[e]; } };
    go(0); if (out.length >= max) break; }
  return out;
}
const part = +(process.env.PART || 0), parts = +(process.env.PARTS || 1);
test('every puzzle has exactly one arrangement', () => { PZ.forEach((P, i) => { if (i % parts !== part) return; const t0 = Date.now(), s = solutions(P, 2); assert.strictEqual(s.length, 1, P.id + ' has ' + s.length); P.names.forEach((_, j) => { if (!RING.includes(P.L)) assert.strictEqual(s[0]['p' + j], P.S['p' + j], P.id); }); if (process.env.SLOW && Date.now() - t0 > 2000) console.log(P.id, Date.now() - t0); }); });
