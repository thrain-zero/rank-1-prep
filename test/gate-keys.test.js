/* A saved GATE mistake is only a key, such as g:ptr:2:0:7. These keys must give the same question for ever.
   After adding a kind at the END of a tier, or a written question at the END of its list, run: UPDATE=1 node --test test/gate-keys.test.js */
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), crypto = require('crypto'), D = path.join(__dirname, '../gate-cse'), FILE = path.join(__dirname, 'gate-keys.json');
const K = require(D + '/js/core.js'); for (const f of ['base', 'c', 'ds', 'algo']) require(`${D}/js/gen-${f}.js`); for (const f of ['core', 'draw', 'verbal', 'read', 'list', 'quant', 'data', 'reason', 'space']) require(`${D}/js/ga-${f}.js`); for (const f of ['core', 'logic', 'sets', 'algebra', 'count', 'graph']) require(`${D}/js/dm-${f}.js`); require(D + '/data/written-ga.js'); const WRITTEN = require(D + '/data/written-dm.js'), sum = x => crypto.createHash('sha1').update(JSON.stringify(x)).digest('hex').slice(0, 10);
test('saved GATE questions stay the same', () => {
  const now = {}; for (const t in K.TIER) K.TIER[t].forEach((a, i) => a.forEach((_, v) => { for (const s of [7, 4000000000]) { K.seed(s); const q = K.GEN[t](i + 1, v); now[`g:${t}:${i + 1}:${v}:${s}`] = sum([q.q, q.o, q.a]); } }));
  for (const t in WRITTEN) WRITTEN[t].forEach((x, i) => { now[`w:${t}:${i}`] = sum([x.o, x.n || 1, x.a, x.l]); });
  if (process.env.UPDATE) { const old = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE)) : {}; for (const k in old) assert.strictEqual(now[k], old[k], k); fs.writeFileSync(FILE, JSON.stringify(now, null, 0).replace(/,/g, ',\n') + '\n'); }
  const old = JSON.parse(fs.readFileSync(FILE)); assert.ok(Object.keys(old).length > 1500); for (const k in old) assert.strictEqual(now[k], old[k], k + ' has changed'); for (const k in now) assert.ok(old[k], k + ' is not in gate-keys.json yet');
});
