/* Shared by the quant tests: builds many questions of every type and asks the second opinion about each of them. */
const test = require('node:test'), assert = require('node:assert'), Q = require('../../js/quant2.js'); require('../../js/quant3.js');
const { text, nums, val, words, setTol } = require('./read.js'), N = +(process.env.SEEDS || 0);
const seedAt = s => (s * 99991 + 7) >>> 0, broken = /undefined|NaN|null|Infinity|\[object|\$\{|(?<!\()--|\d\.\d{7}/;
function sound(q, m) { assert.strictEqual(q.o.length, 5, m); assert.strictEqual(new Set(q.o.map(text)).size, 5, 'two options are the same: ' + m); assert.ok(Number.isInteger(q.a) && q.a >= 0 && q.a < 5, m); for (const x of [q.s, q.q, q.e, ...q.o]) { assert.ok(!broken.test(String(x)), m + ': ' + (String(x).match(broken) || [])[0]); assert.ok((x.match(/<(p|ul|li|b|sup|table|div|svg)\b/g) || []).length === (x.match(/<\/(p|ul|li|b|sup|table|div|svg)>/g) || []).length, 'open tag: ' + m); } assert.ok(q.e.length > 10, 'no explanation: ' + m); }
function topics(checks, few = {}) {
  for (const t in checks) test(`${t}: every question type is worked out a second way`, () => {
    for (const k in Q.T[t]) { const f = checks[t][k]; assert.ok(f, `no check for ${t}.${k}`);
      for (let s = 1; s <= Math.ceil((N || 40) * (few[t + '.' + k] || few[t] || 1)); s++) { const q = Q.one(t, k, seedAt(s)), m = `${t}.${k} seed ${seedAt(s)}`; sound(q, m); const x = words(text((q.s ? q.s + ' ' : '') + q.q)), n = nums(x); assert.deepStrictEqual(q.o.map(o => { setTol(o); return !!f(val(o), n, x, o, q); }), q.o.map((_, i) => i === q.a), m + ': ' + x + ' ' + q.o.map(text).join(' ; ')); } }
  });
}
module.exports = { Q, N, seedAt, sound, topics, text };
