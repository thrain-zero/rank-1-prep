/* Saved mistakes hold only a key, so a key must keep opening the same question. After a wanted change to a type: node test/quant-keys.test.js write */
const fs = require('fs'), path = require('path'), F = path.join(__dirname, 'quant-keys.json'), { Q, text } = require('./quant/all.js'), now = {};
const mark = q => { let h = 5381; for (const c of text(q.s) + '|' + text(q.q) + '|' + q.o.map(text).join('|') + '|' + q.a) h = (Math.imul(h, 33) ^ c.codePointAt(0)) >>> 0; return h; };
for (const t in Q.T) for (const k in Q.T[t]) now[`q:${t}:${k}:12345`] = mark(Q.one(t, k, 12345)); for (const t in Q.S) for (const k in Q.S[t]) now[`d:${t}:${k}:12345:2`] = mark(Q.set(t, k, 12345)[2]);
if (process.argv[2] === 'write') fs.writeFileSync(F, JSON.stringify(now, null, 0).replace(/,/g, ',\n') + '\n');
else require('node:test')('a saved Quant question opens again unchanged', () => { const old = JSON.parse(fs.readFileSync(F)); for (const k in old) require('node:assert').strictEqual(now[k], old[k], k); });
