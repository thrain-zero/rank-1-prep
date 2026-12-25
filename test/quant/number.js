/* A second opinion on the number, equation, chance and statistics stops: counted out or put back, never read from the generator.
   A check gets v: the option, n: the numbers of the question, t: its text, o: the raw option, q: the whole question. */
const { eq, nums, calc, text, roots, relation, relOf } = require('./read.js');
const sum = a => a.reduce((x, y) => x + y, 0), near = (a, b, e = 1e-6) => Math.abs(a - b) < e * Math.max(1, Math.abs(a), Math.abs(b)), range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const memo = {}, once = (k, f) => k in memo ? memo[k] : (memo[k] = f());

/* ---- simplify ---- */
const line = q => text(q.s).replace(/^\| | \|$/g, ''), sides = (s, v) => { const [a, b] = s.split(' = '), side = x => x.trim() === '?' ? v : calc(x, v); return [side(a), side(b)]; };
const exact = (v, n, t, o, q) => { const [a, b] = sides(line(q), v); return near(a, b); };
/* nearest value: the option that leaves the smallest gap, and by a clear margin */
const closest = (v, n, t, o, q) => { const g = q.o.map(x => { const [a, b] = sides(line(q), require('./read.js').val(x)); return Math.abs(a - b); }), s = g.slice().sort((a, b) => a - b); if (s[1] < 3 * s[0]) throw Error('two options are close: ' + g.map(x => x.toFixed(2))); return g[q.o.indexOf(o)] === s[0]; };

/* ---- number series: is there one simple rule for the whole line? ---- */
const dif = t => t.slice(1).map((x, i) => x - t[i]), flat = t => t.every(x => near(x, t[0])), isP = n => n > 1 && range(2, Math.floor(Math.sqrt(n))).every(d => n % d), P = range(2, 120).filter(isP);
const inRow = (d, f) => { const s = Math.sign(d[0]); if (!s) return false; const a = d.map(x => x * s); for (let k = 0; k < 30; k++) if (a.every((x, i) => near(x, f(k + i)))) return true; return false; };
const grows = t => { let u = t; for (let k = 1; k <= 3; k++) { u = dif(u); if (u.length < 2) return false; if (flat(u)) return true; } return false; };
const geo = t => t.every(x => x) && flat(t.slice(1).map((x, i) => x / t[i]));
const steps = t => { for (let a = -1; a <= 7; a += .5) for (const b of [-1, -.5, 0, .5, 1]) { if (a === 1 && !b) continue; const r = []; for (let i = 0; i < t.length - 1; i++) { const k = a + b * i, x = t[i + 1] - t[i] * k; if (k < .5 || Math.abs(x) > 40) break; r.push(x); } if (r.length < t.length - 1) continue; if (flat(r) || r.every((x, i) => near(Math.abs(x), (i + 1) ** 2) && x * r[0] > 0) || r.every((x, i) => near(x, r[0] * (i % 2 ? -1 : 1)))) return true; const d = dif(r); if (flat(d) && near(Math.abs(d[0]), 1) && near(r[0], d[0])) return true; } return false; };
const turns = t => { const a = [], b = []; for (let i = 0; i < t.length - 1; i++) (i % 2 ? b : a).push([t[i], t[i + 1]]); const mul = s => s.length > 1 && flat(s.map(([x, y]) => y / x)), add = s => s.length > 1 && flat(s.map(([x, y]) => y - x)); return mul(a) && add(b) && a.length + b.length > 5 || add(a) && mul(b) && a.length + b.length > 5; };
const two = t => t.length > 7 && flat(dif(t.filter((x, i) => i % 2))) && flat(dif(t.filter((x, i) => !(i % 2)))), pairs = t => t.length > 6 && flat(t.slice(2).map((x, i) => x - t[i] - t[i + 1])) && Math.abs(t[2] - t[1] - t[0]) < 4;
const regular = t => { const d = dif(t); return grows(t) || geo(t) || geo(d) || steps(t) || steps(t.slice().reverse()) || inRow(d, k => (k + 1) ** 3) || inRow(d, k => P[k]) || turns(t) || two(t) || pairs(t) || cubes(t); };
const cubes = t => range(-9, 9).some(c => { const r = t.map(x => Math.cbrt(x - c)); return near(r[0], Math.round(r[0]), 1e-9) && r.every((x, i) => near(x, r[0] + i, 1e-9)); });
const list = s => s.replace(/\(([a-d])\)/g, '$1').split(',').map(x => x.trim()).map(x => /^-?[\d.]+$/.test(x) ? +x : null);
const miss = (v, n, t, o, q) => { const s = list(line(q)); if (s.filter(x => x === null).length !== 1) throw Error('no single gap'); return regular(s.map(x => x === null ? v : x)); };
/* every value that would make the line regular */
const fits = (s, lo = 1, hi = 6000, st = 1) => { const r = []; for (let x = lo; x <= hi; x += st) if (regular(s.map(y => y === null ? x : y))) r.push(x); return r; };
const odd = (v, n, t, o, q) => { const s = list(line(q)), i = s.indexOf(v); if (i < 0) throw Error('not in the line'); if (regular(s)) throw Error('nothing is wrong'); const a = s[i - 1] ?? 0, b = s[i + 1] ?? s[i - 1] * 3, lo = Math.max(1, Math.floor(Math.min(a, b, v) * .5) - 20), hi = Math.ceil(Math.max(a, b, v) * 1.2) + 20; return fits(s.map((x, j) => j === i ? null : x), lo, Math.min(hi, lo + 4000)).length > 0; };
/* second line runs like the first: same differences, or the same a × (…) + (…) at every step */
const linked = (A, b) => { const ways = []; for (let k = -1; k <= 7; k += .5) for (const m of [0, .5, 1]) { const f = i => k + m * i, r = A.slice(1).map((x, i) => x - A[i] * f(i)); if (A.slice(1).some((x, i) => f(i) < .5) || r.some(x => Math.abs(x) > 40 && !(k === 1 && !m))) continue; const d = dif(r); if (flat(r) || r.every((x, i) => near(x, (i + 1) ** 2)) || (flat(d) && near(d[0], 1) && near(r[0], 1)) || (k === 1 && !m && (inRow(r, j => (j + 1) ** 2) || inRow(r, j => (j + 1) ** 3)))) { const Z = [b]; r.forEach((x, i) => Z.push(Z[i] * f(i) + x)); ways.push(Z); } } return ways; };

/* ---- equations ---- */
const pair = (v, n, t, o, q) => { const [a, b] = line(q).split(' | ').map(x => x.replace(/^I+\. /, '')); return relOf(o) === rel(relation(roots(a), roots(b))); }, rel = r => r === '=' ? 'none' : r;
const both = (v, n, t, o, q) => { const E = line(q).split(' | ').map(x => { const m = x.replace(/^I+\. /, '').split(' = '), f = (X, Y) => Function(`return ${m[0].replace(/(\d+)x/g, `$1*(${X})`).replace(/(\d+)y/g, `$1*(${Y})`)}`)(); return [f(1, 0), f(0, 1), +m[1].replace(/,/g, '')]; }), [[a, b, e], [c, d, f]] = E, D = a * d - b * c; if (!D) throw Error('no single point'); return relOf(o) === rel(relation([(e * d - b * f) / D], [(a * f - e * c) / D])); };
const quadOf = s => roots(s.replace(/&.*/, '')).sort((a, b) => a - b);

/* ---- arrangements, written out one by one ---- */
const arr = w => once('w' + w, () => { const r = [], left = {}; for (const c of w) left[c] = (left[c] || 0) + 1; const go = s => { if (s.length === w.length) { r.push(s); return; } for (const c in left) if (left[c]) { left[c]--; go(s + c); left[c]++; } }; go(''); return r; });
const word = t => t.match(/\b[A-Z]{4,}\b/)[0], VOW = /[AEIOU]/, together = s => { const p = [...s].map((c, i) => VOW.test(c) ? i : -1).filter(i => i >= 0); return p.at(-1) - p[0] === p.length - 1; }, apart = s => !/[AEIOU]{2}/.test(s);
const TRI = [[1]]; for (let i = 1; i < 60; i++) TRI.push(range(0, i).map(j => (TRI[i - 1][j - 1] || 0) + (TRI[i - 1][j] || 0))); const pick = (n, r) => TRI[n][r] || 0;
const digitsNo = (t, D) => { const k = /four-digit/.test(t) ? 4 : 3, rep = /may be repeated/.test(t), r = []; for (let x = 10 ** (k - 1); x < 10 ** k; x++) { const s = String(x); if ([...s].every(c => D.includes(+c)) && (rep || new Set(s).size === k)) r.push(x); } return r; };
const rows = n => arr('ABCDEFGHIJ'.slice(0, n)), next2 = s => Math.abs(s.indexOf('A') - s.indexOf('B')) === 1;
const share = (n, k, min) => k === 1 ? (n >= min ? 1 : 0) : sum(range(min, n).map(x => share(n - x, k - 1, min)));

/* ---- chance: list every case ---- */
const COL = 'yellow|blue|red|white|black|green', bagOf = s => Object.fromEntries([...s.matchAll(new RegExp(`(\\d+) (${COL})`, 'g'))].map(m => [m[2], +m[1]])), balls = b => Object.entries(b).flatMap(([c, k]) => Array(k).fill(c)), last = t => t.match(new RegExp(COL, 'g')).at(-1);
const draws = (a, k) => k === 1 ? a.map(x => [x]) : a.flatMap((x, i) => draws(a.slice(i + 1), k - 1).map(r => [x, ...r])), share1 = (L, f) => L.filter(f).length / L.length, ask = t => t.split(/(?<=\.) /).at(-1);
const DECK = ['spade', 'heart', 'diamond', 'club'].flatMap(s => ['ace', 2, 3, 4, 5, 6, 7, 8, 9, 10, 'jack', 'queen', 'king'].map(r => ({ s, r, red: s === 'heart' || s === 'diamond' }))), face = c => ['jack', 'queen', 'king'].includes(c.r);
const cardIs = w => { w = w.replace(/^(an?|the) /, '').replace(/s$/, ''); if (/^(spade|heart|diamond|club)$/.test(w)) return c => c.s === w; if (/^(ace|king|queen|jack)$/.test(w)) return c => c.r === w; const m = w.match(/^(red|black)(?: (.*))?$/); if (m) return c => c.red === (m[1] === 'red') && (!m[2] || m[2] === 'card' || (m[2] === 'face card' ? face(c) : c.r === m[2])); if (/^face card/.test(w)) return face; const a = w.match(/^ace of a (red|black) suit$/); if (a) return c => c.r === 'ace' && c.red === (a[1] === 'red'); throw Error('card: ' + w); };
const PAIRS = draws(DECK, 2), twoDice = range(1, 6).flatMap(a => range(1, 6).map(b => [a, b])), coins = k => range(0, 2 ** k - 1).map(x => x.toString(2).padStart(k, '0')), heads = s => s.replace(/0/g, '').length, NUMW = { Two: 2, Three: 3, Four: 4, Five: 5 };
const bags = t => [...t.matchAll(/Bag \d has ([^.]*)\./g)].map(m => balls(bagOf(m[1])));

/* ---- data ---- */
const mean = a => sum(a) / a.length, vari = a => mean(a.map(x => x * x)) - mean(a) ** 2, asc = a => a.slice().sort((x, y) => x - y), median = a => { const s = asc(a), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }, modes = a => { const c = {}; a.forEach(x => c[x] = (c[x] || 0) + 1); const m = Math.max(...Object.values(c)); return Object.keys(c).filter(x => c[x] === m).map(Number); };
const spread = (V, F) => V.flatMap((v, i) => Array(F[i]).fill(v)), given = t => nums(t.split(' | ').slice(0, -1).join(' | ')), classes = n => ({ lo: range(0, 4).map(i => n[2 * i]), h: n[1] - n[0], f: n.slice(10, 15) });

/* ---- quantities ---- */
const PH = [
  [/^(\S+)% of (\d+)$/, (p, a) => p * a / 100], [/^(\d+)\/(\d+) of (\d+)$/, (n, d, a) => n * a / d], [/^(\d+) - (\d+)$/, (a, b) => a - b],
  [/average of (\d+) consecutive odd numbers, the smallest of which is (\d+)$/, (n, a) => mean(range(0, n - 1).map(i => a + 2 * i))], [/raises the average of (\d+) numbers from (\d+) to (\d+)/, (n, m, k) => k * (n + 1) - m * n],
  [/days (\d+) workers need .* that (\d+) workers finish in (\d+) days/, (n, m, d) => m * d / n], [/A alone takes (\d+) days and B alone takes (\d+) days/, (a, b) => 1 / (1 / a + 1 / b)],
  [/costs ₹([\d,]+), is marked (\d+)% above cost and is sold at (\d+)% discount/, (c, m, d) => c * (1 + m / 100) * (1 - d / 100)], [/cost price of an article sold for ₹([\d,]+) at (\d+)% profit/, (s, g) => s / (1 + g / 100)],
  [/simple interest on ₹([\d,]+) at (\d+)% a year for (\d+) years/, (p, r, y) => p * r * y / 100], [/compound interest on ₹([\d,]+) at (\d+)% a year for (\d+) years, compounded yearly/, (p, r, y) => p * (1 + r / 100) ** y - p],
  [/parent whose child is (\d+), if in (\d+) years the parent will be (\d+) times/, (c, y, k) => (c + y) * k - y], [/ages of A and B are in the ratio (\d+) : (\d+) and in (\d+) years they will add up to (\d+)/, (a, b, y, s) => (s - 2 * y) * a / (a + b)],
  [/go (\d+) km (downstream|upstream), if its speed in still water is (\d+) km\/h and the stream runs at (\d+)/, (d, w, b, s) => d / (w === 'upstream' ? b - s : b + s)], [/longest side is (\d+) m and one other side is (\d+) m/, (h, a) => Math.sqrt(h * h - a * a) * a / 2],
  [/rectangle whose length is (\d+) m and whose perimeter is (\d+) m/, (l, p) => l * (p / 2 - l)], [/circle whose radius is (\d+) m/, r => 22 / 7 * r * r], [/train (\d+) m long takes to cross a platform (\d+) m long at (\d+) km\/h/, (l, p, s) => (l + p) / (s / 3.6)],
  [/two dice show a total of (\d+)/, s => share1(twoDice, d => sum(d) === s)], [/two (\w+) balls together from a bag with (.*) balls$/, (c, b) => share1(draws(balls(bagOf(b)), 2), d => d.every(x => x === c))],
  [/tickets numbered 1 to (\d+) shows a multiple of (\d+)/, (n, m) => share1(range(1, n), x => x % m === 0)], [/exactly (\d) heads? in (\d) tosses/, (k, n) => share1(coins(n), s => heads(s) === k)],
  [/mixture of (\d+) kg of rice at ₹(\d+) a kg and (\d+) kg at ₹(\d+) a kg/, (a, p, b, r) => (a * p + b * r) / (a + b)],
];
const quantity = s => { const e = s.match(/^[xy], where (.*)$/); if (e) return roots(e[1]); for (const [re, f] of PH) { const m = s.match(re); if (m) return [f(...m.slice(1).map(x => /^[\d.,]+$/.test(x) ? +x.replace(/,/g, '') : x))]; } throw Error('quantity: ' + s); };
const compare = (v, n, t, o, q) => { const [a, b] = text(q.s).split(' | ').map(x => x.replace(/^\| /, '').trim()).filter(x => /^Quantity I/.test(x)).map(x => quantity(x.replace(/^Quantity I+\. /, '').replace(/ \|$/, ''))); return relOf(o) === rel(relation(a, b)); };

module.exports = {
  approx: {
    ...Object.fromEntries(['bod', 'pcs', 'root', 'frac', 'miss', 'cube', 'idq', 'idx', 'mixf', 'nest', 'idx3', 'surd'].map(k => [k, exact])), ...Object.fromEntries(['ap1', 'ap2', 'apsq', 'apq', 'ap3', 'both', 'xin', 'rat'].map(k => [k, closest])),
    big: (v, n, t, o, q) => { const V = q.o.map(x => nums(text(x))[0]); return v === (/largest/.test(t) ? Math.max(...V) : Math.min(...V)); },
    tele: (v, n, t, o, q) => { const m = [...line(q).matchAll(/1\/\((\d+) × (\d+)\)/g)].map(x => [+x[1], +x[2]]), d = m[0][1] - m[0][0]; let s = 0; for (let a = m[0][0]; a <= m.at(-1)[0]; a += d) s += 1 / (a * (a + d)); return near(v, s); },
  },
  numser: {
    ...Object.fromEntries(['dap', 'geo', 'sqr', 'cub', 'dbl', 'alt', 'mul', 'mulp', 'half', 'dsq', 'dcu', 'dpr', 'dgeo', 'div', 'sum2', 'fra', 'turn', 'turn2', 'mulq', 'down', 'dpro', 'dd', 'n3n'].map(k => [k, miss])), wrong1: odd, wrong2: odd, wrong3: odd,
    link: (v, n, t, o, q) => { const [a, b] = line(q).split(' | ').map(list), k = 'abcd'.indexOf(q.q.match(/\(([a-d])\)/)[1]) + 1, W = [...new Set(linked(a, b[0]).map(z => z[k].toFixed(4)))]; if (W.length !== 1) throw Error('rules: ' + W); return near(v, +W[0], .005 / Math.max(1, v)) || near(v, +W[0]); },
    duo: (v, n, t, o, q) => { const [x, y] = line(q).split(' | ').map(s => { const l = list(s); return once('f' + s, () => fits(l)); }); if (x.length !== 1 || y.length !== 1) throw Error(`x: ${x}, y: ${y}`); return v === (/x - y/.test(t) ? x[0] - y[0] : x[0] + y[0]); },
  },
  quad: {
    ...Object.fromEntries(['plain', 'rootsq', 'coef', 'cube', 'move', 'part', 'bigc', 'surd'].map(k => [k, pair])), line: both,
    other: (v, n, t) => { const m = t.match(/of (.*) \+ c = 0 is (-?\d+)/), R = roots(`${m[1]} + ${v} = 0`.replace('+ -', '- ')); return R.some(r => near(r, +m[2])); },
    param: (v, [, c, , d]) => { const D = v * v - 4 * c; return v > 0 && D > 0 && near(Math.sqrt(D), d); },
    sym: (v, n, t) => { const [a, b] = roots(t.match(/roots of (.*? = 0)/)[1]); return near(v, /1\/α/.test(t) ? 1 / a + 1 / b : /α\^\(3\)/.test(t) ? a ** 3 + b ** 3 : a * a + b * b); },
    news: (v, n, t, o) => { const m = t.match(/roots that are (\d+) (more than|times) the roots of (.*? = 0)/), f = x => m[2] === 'times' ? x * m[1] : x + +m[1], A = quadOf(m[3]).map(f), Z = quadOf(text(o)); return Z.length === 2 && A.every((x, i) => near(x, Z[i])); },
  },
  qcomp: Object.fromEntries(['pcfr', 'pcpc', 'avg', 'work', 'trade', 'interest', 'sisi', 'spsp', 'ages', 'boats', 'areas', 'trains', 'dice', 'coins', 'circle', 'blend', 'roots', 'one'].map(k => [k, compare])),
  numbers: {
    hcf: (v, [a, b]) => v === Math.max(...range(1, a).filter(d => a % d === 0 && b % d === 0)), lcm: (v, [a, b, c]) => { let k = 1; while (k % a || k % b || k % c) k++; return v === k; }, rem: (v, [r, d, k]) => range(0, 5).every(q => (q * d + r) * k % d === v),
    cons: (v, [n, s], t) => { const d = /even|odd/.test(t) ? 2 : 1, a = range(0, n - 1).map(i => v - d * i); return sum(a) === s && (d === 1 || v % 2 === (/odd/.test(t) ? 1 : 0)); }, part: (v, [f, k, b]) => near(v * f, b + k), divd: (v, n, t) => { const [, a, b, m] = t.match(/number (\d+)\*(\d+) is divisible by (\d+)/); return +(a + v + b) % m === 0; },
    unit: (v, [a, b, c]) => a * b * c % 10 === v, hcfr: (v, [a, b, c, p, q, r]) => v === Math.max(...range(1, a).filter(d => a % d === p && b % d === q && c % d === r)),
    lcmr: (v, n, t) => { let k = 1; if (/above/.test(t)) { const r = n[0]; for (k = r + 1; n.slice(2, 5).some(d => k % d !== r); k++); } else for (; [0, 1, 2].some(i => k % n[3 + i] !== n[i]); k++); return v === k; },
    twod: (v, [s, d], t) => { const a = Math.floor(v / 10), b = v % 10; return v > 9 && v < 100 && a + b === s && 10 * b + a === v + (/less/.test(t) ? -d : d); }, buy: (v, [a, b, s, c, d, z]) => { const y = (s - a * v) / b; return y > 0 && near(c * v + d * y, z); },
    upow: (v, [a, b], t) => { const [, w, x, y, z] = t.match(/(\d+)\^\((\d+)\) \+ (\d+)\^\((\d+)\)/).map(BigInt.length ? (s => /^\d+$/.test(s) ? BigInt(s) : 0n) : 0); return (w ** x + y ** z) % 10n === BigInt(v); },
    hl: (v, [h, l, a]) => { let g = a, x = v; while (x) [g, x] = [x, g % x]; return g === h && a * v / g === l; }, legs: (v, [h, l]) => 4 * v + 2 * (h - v) === l, fact: (v, [n]) => range(1, n).filter(d => n % d === 0).length === v,
    zero: (v, [n]) => { let f = 1n; for (let i = 2n; i <= BigInt(n); i++) f *= i; return String(f).match(/0*$/)[0].length === v; }, rpow: (v, n, t) => { const m = t.match(/(\d+)\^\((\d+)\) is divided by (\d+)/).slice(1).map(BigInt); return Number(m[0] ** m[1] % m[2]) === v; },
    div2: (v, [a, b, p, q]) => range(a, b).filter(x => x % p === 0 || x % q === 0).length === v, apsum: (v, n, t) => sum((/three-digit/.test(t) ? range(100, 999) : range(10, 99)).filter(x => x % n.at(-1) === 0)) === v,
    three: (v, n, t) => { const m = [...t.matchAll(/([A-Z][a-z]+) and ([A-Z][a-z]+) have (\d+)/g)].map(x => [x[1], x[2], +x[3]]), w = t.match(/How many does ([A-Z][a-z]+)/)[1], with1 = m.filter(x => x.includes(w)), o = m.find(x => !x.includes(w)); return with1.length === 2 && sum(with1.map(x => x[2] - v)) === o[2]; },
    succ: (v, [a, b, c, p, q, r, z]) => { const x = Math.floor(v / a), y = Math.floor(x / b); return v % a === p && x % b === q && y % c === r && Math.floor(y / c) === z; }, gp: (v, [k, a, b]) => { let s = 0, x = a; for (let i = 0; i < k; i++, x *= b / a) s += x; return near(v, s); },
  },
  count: {
    word: (v, n, t) => arr(word(t)).length === v, rep: (v, n, t) => arr(word(t)).length === v, vtog: (v, n, t) => arr(word(t)).filter(together).length === v, vnot: (v, n, t) => arr(word(t)).filter(apart).length === v, rank: (v, n, t) => arr(word(t)).sort().indexOf(word(t)) + 1 === v,
    team: (v, [k, n]) => pick(n, k) === v, shake: (v, [n], t) => /There were/.test(t) ? pick(v, 2) === n : /diagonals/.test(t) ? pick(n, 2) - n === v : /cards/.test(t) ? sum(range(1, n).map(() => n - 1)) === v : pick(n, 2) === v,
    digits: (v, n, t) => digitsNo(t, n).length === v, even: (v, n, t) => { const m = t.match(/digits (\d) to (\d)/), d = /divisible by (\d+)/.exec(t); return digitsNo(t, range(+m[1], +m[2])).filter(x => d ? x % d[1] === 0 : x % 2 === (/odd/.test(t) ? 1 : 0)).length === v; },
    choice: (v, n, t) => { if (/menu/.test(t)) return n[0] * n[1] * n[2] === v; let c = 0; for (let a = 0; a < n[0]; a++) for (let b = 0; b < n[1]; b++) for (let d = 0; d < n[1]; d++) for (let e = 0; e < n[0]; e++) if (!/without/.test(t) || (a !== e && b !== d)) c++; return c === v; },
    mixt: (v, [a, b, m, w]) => pick(m, a) * pick(w, b) === v, least: (v, [k, m, w]) => sum(range(1, k).map(j => pick(w, j) * pick(m, k - j))) === v, most: (v, [k, m, w, z], t) => sum(range(0, k).filter(j => /at most/.test(t) ? j <= z : j >= z).map(j => pick(w, j) * pick(m, k - j))) === v,
    round: (v, [n], t) => { if (n > 8) { let f = 1; for (let i = 2; i < n; i++) f *= i; return v === (/necklace/.test(t) ? f / 2 : /next/.test(t) ? 2 * f / (n - 1) : f); } const L = once('r' + n, () => rows(n).filter(s => s[0] === 'A')); return v === (/necklace/.test(t) ? new Set(L.map(s => { const r = 'A' + [...s.slice(1)].reverse().join(''); return s < r ? s : r; })).size : /next/.test(t) ? L.filter(s => s[1] === 'B' || s.at(-1) === 'B').length : L.length); },
    apart: (v, [n]) => rows(n).filter(s => !next2(s)).length === v, points: (v, [n, m], t) => { const k = /triangles/.test(t) ? 3 : 2, L = draws(range(1, n), k), c = L.filter(p => p.every(x => x <= m)).length; return v === L.length - c + (k === 2 ? 1 : 0); }, share: (v, [n, k], t) => share(n, k, /at least one/.test(t) ? 1 : 0) === v,
  },
  prob: {
    one: (v, n, t) => near(v, share1(balls(bagOf(t.split('. ')[0])), c => /is not/.test(t) !== (c === last(t)))), dice: (v, n, t) => near(v, share1(twoDice, ([a, b]) => /odd/.test(t) ? a * b % 2 : /same/.test(t) ? a === b : /more than/.test(t) ? a + b > n[0] : a + b === n[0])),
    coin: (v, n, t) => near(v, share1(coins(NUMW[t.split(' ')[0]]), s => /at least one/.test(t) ? heads(s) > 0 : /same side/.test(t) ? !heads(s) || heads(s) === s.length : heads(s) === n[0])),
    card: (v, n, t) => { const w = t.match(/that it is (.*?)( \(.*\))?\?/)[1], x = w.match(/^neither (.*) nor (.*)$/), f = (x ? x.slice(1) : w.split(' or ')).map(cardIs); return near(v, share1(DECK, c => f.some(g => g(c)) !== !!x)); },
    num: (v, [a, b, p, q]) => near(v, share1(range(a, b), x => x % p === 0 || (q && x % q === 0))), twoc: (v, n, t) => near(v, share1(draws(balls(bagOf(t.split('. ')[0])), 2), d => /same colour/.test(t) ? d[0] === d[1] : /different/.test(t) ? d[0] !== d[1] : /at least/.test(t) ? d.includes(last(t)) : d.every(c => c === last(t)))),
    three: (v, n, t) => near(v, share1(draws(balls(bagOf(t.split('. ')[0])), 3), d => { const k = d.filter(c => c === last(t)).length; return /different/.test(t) ? new Set(d).size === 3 : /at least one/.test(t) ? k > 0 : k === 2; })),
    solve: (v, [a, b], t) => near(v, /exactly one/.test(t) ? a * (1 - b) + b * (1 - a) : /both/.test(t) ? a * b : 1 - (1 - a) * (1 - b)), comm: (v, [k, m, w, j]) => near(v, pick(m, j) * pick(w, k - j) / pick(m + w, k)),
    cards2: (v, n, t) => near(v, once(t, () => { const m = t.match(/one is (.*) and the other (.*)\?/), b = t.match(/both are (.*?)( \(.*\))?\?/); if (m) { const [f, g] = m.slice(1).map(cardIs); return share1(PAIRS, ([x, y]) => f(x) && g(y) || f(y) && g(x)); } if (/same suit/.test(t)) return share1(PAIRS, ([x, y]) => x.s === y.s); const f = cardIs(b[1]); return share1(PAIRS, p => p.every(f)); })),
    row: (v, n, t) => near(v, /word/.test(t) ? share1(arr(word(t)), together) : share1(rows(n[0]), s => next2(s) !== /do not/.test(t))),
    findn: (v, n, t) => { const b = bagOf(t.split('. ')[0]), a = sum(Object.values(b)), all = a + v, c = t.match(new RegExp(`(?:it is|both are) (${COL}) is`))[1], w = t.match(new RegExp(`some (${COL})`))[1], k = c === w ? v : b[c], p = n[2]; return near(p, /Two balls/.test(t) ? pick(k, 2) / pick(all, 2) : k / all); },
    bags: (v, n, t) => near(v, mean(bags(t).map(b => share1(b, c => c === last(t))))), move: (v, n, t) => { const [A, Z] = bags(t); return near(v, mean(A.map(m => share1([...Z, m], c => c === last(t))))); },
    odds: (v, [a, b, c, d], t) => { const p = b / (a + b), q = c / (c + d); return near(v, /both/.test(t) ? p * q : p + q - p * q); }, hit3: (v, [a, b, c], t) => near(v, sum(coins(3).filter(s => /exactly one/.test(t) ? heads(s) === 1 : heads(s) > 0).map(s => [a, b, c].reduce((p, x, i) => p * (s[i] === '1' ? x : 1 - x), 1)))),
    given: (v, n, t) => { const c = t.match(new RegExp(`from it is (${COL})`))[1], P = bags(t).map(b => share1(b, x => x === c)), i = n.at(-1) - 1; return near(v, P[i] / sum(P)); },
  },
  stats: {
    mean: (v, n) => eq(v, mean(n)), median: (v, n) => eq(v, median(n)), mode: (v, n, t) => { if (/range/.test(t)) return v === Math.max(...n) - Math.min(...n); const m = modes(n); if (m.length > 1) throw Error('two modes'); return m[0] === v; }, missing: (v, n) => { const d = n.slice(0, -2); return n.at(-2) === d.length + 1 && near(mean([...d, v]), n.at(-1)); },
    join: (v, [a, p, b, r]) => eq(v, (a * p + b * r) / (a + b)), fmode: (v, n, t) => { const a = spread(n.slice(0, 5), n.slice(5, 10)); if (/median/.test(t)) return v === median(a); const m = modes(a); if (m.length > 1) throw Error('two modes'); return m[0] === v; }, fmean: (v, n) => eq(v, mean(spread(n.slice(0, 5), n.slice(5, 10)))),
    fmiss: (v, n, t) => { const V = n.slice(0, 5), F = t.match(/Frequency \| (.*?) \| The/)[1].split(' | ').map(x => x === 'f' ? v : +x); return near(sum(V.map((x, i) => x * F[i])) / sum(F), n.at(-1)); }, wrong: (v, [n, m, a, b]) => eq(v, (n * m - b + a) / n), sd: (v, n, t) => eq(v, /variance/.test(t) ? vari(n) : Math.sqrt(vari(n))),
    shift: (v, [m, k, c], t) => eq(v, /mean/.test(t) ? m * k - c : /variance/.test(t) ? m * k * k : /increased/.test(t) ? m : m * k), emp: (v, [a, b], t) => { const x = { [t.match(/the (mode|mean) is/)[1]]: a, [t.match(/and the (median|mean) is/)[1]]: b, [t.match(/What is the (\w+), by/)[1]]: v }; return near(x.mode, 3 * x.median - 2 * x.mean); },
    md: (v, n) => eq(v, mean(n.map(x => Math.abs(x - mean(n))))), cv: (v, [a, b], t) => { const [c, m, s] = /What is the standard/.test(t) ? [a, b, v] : /What is the mean/.test(t) ? [a, v, b] : [v, a, b]; return near(c, s / m * 100, 1e-3); },
    steady: (v, n, t, o, q) => { const R = [...t.matchAll(/([A-Z][a-z]+) \| (\d[\d.]*) \| (\d[\d.]*)/g)].map(m => [m[1], m[3] / m[2]]).sort((a, b) => a[1] - b[1]); if (R.length < 4 || near(R[0][1], R[1][1], 1e-3)) throw Error('steady'); return text(o) === R[0][0]; },
    means3: (v, [a, b], t) => eq(v, /arithmetic/.test(t) ? b * b / a : /geometric/.test(t) ? Math.sqrt(a * b) : 2 / (1 / a + 1 / b)), sums: (v, [n, s, z], t) => { const x = z / n - (s / n) ** 2; return eq(v, /variance/.test(t) ? x : Math.sqrt(x)); }, first: (v, [n], t) => eq(v, vari(range(1, n).map(i => /odd/.test(t) ? 2 * i - 1 : /even/.test(t) ? 2 * i : i))),
    gmean: (v, n) => { const { lo, h, f } = classes(n); return eq(v, sum(f.map((x, i) => x * (lo[i] + h / 2))) / sum(f)); }, gmed: (v, n) => { const { lo, h, f } = classes(n); let c = 0, i = 0; while (c + f[i] < sum(f) / 2) c += f[i++]; return eq(v, lo[i] + (sum(f) / 2 - c) / f[i] * h); },
    gmode: (v, n) => { const { lo, h, f } = classes(n), m = Math.max(...f), i = f.indexOf(m), a = f[i - 1] || 0, b = f[i + 1] || 0; if (f.lastIndexOf(m) !== i) throw Error('two modes'); return eq(v, lo[i] + (m - a) / (2 * m - a - b) * h); },
    jsd: (v, n) => { const [, a, m, s, , b, k, z, N] = n, M = (a * m + b * k) / (a + b); if (N !== a + b) throw Error('size'); return eq(v, (a * (s * s + m * m) + b * (z * z + k * k)) / N - M * M); }, fix: (v, [n, m, s, a, b]) => { const M = (n * m - a + b) / n; return eq(v, (n * (s * s + m * m) - a * a + b * b) / n - M * M); },
    find2: (v, [m, s, a, b, c], t) => { const w = 5 * m - a - b - c - v; return near(vari([a, b, c, v, w]), s) && (/larger/.test(t) ? v > w : v < w); }, group: (v, [n, m, g, b]) => near((v * g + (n - v) * b) / n, m),
  },
};
