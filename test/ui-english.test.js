/* The English pages in a real browser: every tab of every stop, rounds, reports and mocks. */
const { test, assert, open, opts, right } = require('./browser.js');
const PHONE = { viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true }, wide = p => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
for (const [name, size] of [['phone', PHONE], ['desktop', {}]]) test(`every tab of every English stop opens on a ${name}`, opts, async () => {
  const p = await open(size); await p.go('english'); await p.waitForSelector('#mapw svg'); assert.ok(await wide(p) <= 0, 'map'); assert.strictEqual(await p.locator('#mapw a[href="#longread"]').count(), 1);
  for (const t of await p.evaluate(() => orderOf('english'))) for (const tab of ['play', 'learn', 'rules', 'drill']) {
    await p.evaluate(([t, tab]) => { stopPage(t, tab); }, [t, tab]); await p.waitForTimeout(15); assert.ok(await wide(p) <= 0, `${t} ${tab} is too wide`); const text = await p.textContent('#pane'); assert.ok(text.length > 60 && !/undefined|NaN|\[object/.test(text), `${t} ${tab}`);
    if (tab === 'play') { const c = p.locator('#toy button'); for (let i = 0; i < await c.count(); i++) if (await c.nth(i).isVisible() && await c.nth(i).isEnabled()) await c.nth(i).click(); assert.ok(await wide(p) <= 0, `${t} toy is too wide`); assert.doesNotMatch(await p.textContent('#toy'), /undefined|NaN/); }
    if (tab === 'learn') { await p.evaluate(() => document.querySelectorAll('.ty details').forEach((d, i) => { if (i < 12) d.open = true; })); await p.waitForTimeout(20); assert.ok(await wide(p) <= 0, `${t} solved is too wide`); assert.doesNotMatch(await p.textContent('.ty'), /undefined|NaN/); }
  } assert.deepStrictEqual(p.errs, []);
});
test('a full round clears the level and ends with a report of the time', opts, async () => {
  const p = await open(PHONE); await p.go('agreement'); await p.click('#tb-drill'); await p.click('#lv2');
  for (let i = 0; i < 10; i++) { const k = await p.evaluate(() => 0) || null; await p.waitForSelector('.opts .opt:not(:disabled)'); const a = await p.evaluate(() => { const o = [...document.querySelectorAll('.opt span')].map(x => x.innerHTML), s = document.querySelector('.stem').innerHTML; for (const id of En.names('agreement', 2)) for (const q of [En.one('agreement', id, 1)]) if (q.s === s && q.o.slice().sort().join() === o.slice().sort().join()) return o.indexOf(q.o[q.a]); return -1; }); assert.strictEqual(k, null); assert.strictEqual(await p.locator('.paper').count(), 0); await p.click(`.opt[data-i="${a < 0 ? 0 : a}"]`); await p.click('#nq'); }
  await p.waitForSelector('.tq'); assert.strictEqual(await p.locator('.tq details').count(), 10); assert.match(await p.textContent('.sum'), /total time/); assert.ok(await wide(p) <= 0); assert.deepStrictEqual(p.errs, []);
});
test('80% clears an English stop, the English map and the line of the paper fill in, mistakes come back', opts, async () => {
  const p = await open(); await p.go('fillers'); const keys = await p.evaluate(() => { const k = keysFor('fillers', 2, 10); round({ t: 'fillers', l: 2, keys: k.slice(), title: 'x', kind: 'drill', quit() {}, again() {} }); return k; });
  assert.strictEqual(new Set(keys.map(k => k.split(':')[2])).size, 10); for (const [i, k] of keys.entries()) { const a = await right(p, k); await p.click(`.opt[data-i="${i ? a : (a + 1) % 5}"]`); await p.click('#nq'); }
  await p.waitForSelector('.tq'); assert.match(await p.textContent('h1'), /cleared/); assert.deepStrictEqual(await p.evaluate(() => P.lv.fillers), [0, 1, 0]); assert.deepStrictEqual(await p.evaluate(() => Object.keys(P.mist)), [keys[0]]);
  await p.click('#mp'); await p.waitForSelector('#mapw svg'); assert.match(await p.textContent('.head h1'), /English/); assert.match(await p.textContent('.stats'), /1 of 24/); await p.go('rbi-grade-a'); await p.reload(); await p.waitForSelector('.trk'); assert.match(await p.textContent('.trk span:nth-child(3)'), /1 of 24 cleared/); await p.go('mistakes'); await p.click('#go'); assert.strictEqual(await p.locator('.opt').count(), 5); assert.deepStrictEqual(p.errs, []);
});
test('the passage stays beside its questions and keeps its place on a phone', opts, async () => {
  const p = await open({ viewport: { width: 360, height: 700 }, isMobile: true, hasTouch: true }); await p.go('longread'); await p.click('#tb-drill'); await p.click('#lv1'); await p.waitForSelector('.psg'); const box = await p.locator('.psg').boundingBox(); assert.ok(box.height < 340); assert.ok((await p.locator('.ask').boundingBox()).y < 700);
  const one = await p.textContent('.psg'); await p.evaluate(() => { document.querySelector('.psg').scrollTop = 120; }); await p.waitForTimeout(60); await p.click('.opt'); await p.click('#nq'); assert.strictEqual(await p.textContent('.psg'), one); assert.ok(Math.abs(await p.evaluate(() => document.querySelector('.psg').scrollTop) - 120) < 3); assert.deepStrictEqual(p.errs, []);
});
for (const [x, n, size] of [['EA', 20, PHONE], ['EB', 30, {}]]) test(`an English mock ${x} has ${n} different questions, keeps its clock and is scored`, opts, async () => {
  const p = await open(size); await p.go('mock'); const many = await p.evaluate(x => Array.from({ length: 40 }, () => mockKeys(x)).map(k => [k.length, new Set(k.map(y => { const z = y.split(':'); return z[1] + ':' + En.base(z[2]) + ':' + (z[4] ?? ''); })).size, k.every(fromKey), k.filter(y => fromKey(y).s.includes('class="psg"')).length]), x);
  for (const [a, b, ok, t] of many) { assert.strictEqual(a, n); assert.strictEqual(b, n); assert.ok(ok); assert.ok(x === 'EA' ? t === 5 || t === 10 : t === 9, 'passages ' + t); }
  await p.click('#m' + x); await p.waitForSelector('.opts'); const K = await p.evaluate(() => M.k); for (let i = 0; i < n; i++) { if (i < n - 3) await p.click(`.opt[data-i="${i < 12 ? await right(p, K[i]) : (await right(p, K[i]) + 1) % 5}"]`); assert.ok(await wide(p) <= 0); if (i < n - 1) await p.click('#nx'); }
  await p.click('#sb'); await p.click('#sb'); await p.waitForSelector('.sum'); const w = n - 15; assert.match(await p.textContent('.sum'), new RegExp(`12 right, ${w} wrong, 3 blank`)); assert.match(await p.textContent('.sum b'), new RegExp((12 - w * (x === 'EA' ? 1 / 3 : 1 / 4)).toFixed(1).replace('.', '\\.'))); assert.deepStrictEqual(p.errs, []);
});
test('your own set mixes English with the other sections', opts, async () => {
  const p = await open(); await p.go('build'); for (const t of ['syll', 'percent', 'idioms', 'cloze']) await p.click(`.bld [data-t="${t}"]`); await p.click('#bn [data-v="30"]'); const k = await p.evaluate(() => mineKeys(mine)); assert.strictEqual(k.length, 30); assert.deepStrictEqual([...new Set(await p.evaluate(k => k.map(x => fromKey(x).t), k))].sort(), ['cloze', 'idioms', 'percent', 'syll']); await p.click('#go'); await p.waitForSelector('.opts');
  const all = await p.evaluate(() => orderOf('english').map(t => [t, mineKeys({ t: [t], n: 50, l: 2 })])); for (const [t, a] of all) { assert.ok(a.length >= 8, t); assert.strictEqual(new Set(a).size, a.length, t); } assert.deepStrictEqual(p.errs, []);
});
