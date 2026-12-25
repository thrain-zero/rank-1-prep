/* The home page leads to the exams. Everything for RBI Grade A is inside its own page, and the red line there shows what the person has cleared. */
const { test, assert, open, opts } = require('./browser.js'), PHONE = { viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true };
const red = p => p.$$eval('.trk>span', a => a.map(s => { const u = s.querySelector('u'), r = x => x.getBoundingClientRect(), tall = innerWidth <= 760, d = tall ? 'height' : 'width'; return { on: s.classList.contains('on'), part: u ? r(u)[d] / r(s)[d] : 0, past: u ? r(u)[d] - 27 : 0, text: s.textContent }; }));
const clear = (p, r, q) => p.evaluate(([r, q]) => { P.lv = {}; orderOf('reasoning').slice(0, r).concat(orderOf('quant').slice(0, q)).forEach(t => { P.lv[t] = [1, 1, 0]; }); save(); route(true); }, [r, q]);

for (const [name, o] of [['desktop', {}], ['phone', PHONE]]) test('the red line follows the stops that are cleared: ' + name, opts, async () => {
  const p = await open(o); await p.go('rbi-grade-a'); let r = await red(p); assert.strictEqual(r.length, 5); r.forEach(x => assert.deepStrictEqual([x.on, x.part], [false, 0], 'a new user has no red')); assert.match(r[0].text, /0 of 21 cleared/); assert.match(r[1].text, /0 of 27 cleared/);
  await p.evaluate(() => { P.lv.ineq = [1, 0, 0]; route(true); }); assert.strictEqual((await red(p))[0].part, 0, 'the warm-up alone does not clear a stop');
  await clear(p, 1, 0); r = await red(p); assert.ok(r[0].past >= 4 && r[0].part < .5, 'one stop can be seen past the dot'); assert.strictEqual(r[1].part, 0); let was = 0;
  for (const n of [5, 10, 15, 20]) { await clear(p, n, 0); r = await red(p); assert.ok(r[0].part > was && r[0].part < 1 && !r[0].on, n + ' stops'); was = r[0].part; }
  await clear(p, 21, 27); r = await red(p); for (const i of [0, 1]) assert.ok(r[i].on && Math.abs(r[i].part - 1) < .01); for (const i of [2, 3, 4]) assert.deepStrictEqual([r[i].on, r[i].part], [false, 0]);
  await p.reload(); assert.ok((await red(p))[0].on); assert.deepStrictEqual(p.errs, []);
});
test('the home page holds only the exams, and Grade A holds its sections, reports and plan', opts, async () => {
  const p = await open(); await p.go(''); await clear(p, 3, 2); await p.evaluate(() => { P.sets = [{ d: 5, k: 'drill', t: 'dir', l: 2, q: [['n:dir:2:1', 9, 1]] }]; route(); }); const main = await p.textContent('#app');
  for (const s of ['.trk', '.next', '.sit', '.srs', 'a[href="#reasoning"]', 'a[href="#quant"]']) assert.strictEqual(await p.locator(s).count(), 0, s); assert.match(main, /5 of 48 stops cleared/); assert.deepStrictEqual(await p.$$eval('.ex', a => a.map(x => x.getAttribute('href'))), ['#rbi-grade-a', 'gate-cse/']);
  await p.click('.ex >> nth=0'); await p.waitForSelector('.trk'); for (const s of ['.next #go', '.sit', '.srs a[href="#report-5"]', '.lev a[href="#reasoning"]', '.lev a[href="#quant"]']) assert.strictEqual(await p.locator(s).count(), 1, s);
  await p.click('.lev a[href="#quant"]'); await p.waitForSelector('#mapw svg'); await p.click('.site a[href="#rbi-grade-a"]'); await p.waitForSelector('.trk'); await p.click('#go'); await p.waitForSelector('#tb-drill'); await p.click('#bk'); await p.waitForSelector('#mapw svg'); await p.click('.br'); await p.waitForSelector('.exs'); assert.deepStrictEqual(p.errs, []);
});
test('every address from before still opens its page', opts, async () => {
  const p = await open(), want = { 'rbi-grade-a': 'RBI Grade A \\(General\\)', reasoning: 'Reasoning, start', quant: 'Quant, start', build: 'Build a set', mock: 'Full mock', mistakes: 'mistake', reports: 'Reports', time: 'Your time', progress: 'Progress', ineq: 'Inequality', percent: 'Percent', nothing: 'Rank 1 prep' };
  for (const h in want) { await p.go(h); assert.match(await p.textContent('h1'), RegExp(want[h], 'i'), h); } assert.deepStrictEqual(p.errs, []);
});
test('a mock in progress is named on the home page and resumed from Grade A', opts, async () => {
  const p = await open(); await p.go('mock'); await p.click('#mQA'); await p.waitForSelector('.clock'); await p.evaluate(() => { saveM(); location.hash = ''; }); await p.waitForSelector('.exs'); assert.match(await p.textContent('.ex >> nth=0'), /Quant Grade A mock in progress/); await p.click('.ex >> nth=0'); await p.click('#go'); await p.waitForSelector('.clock'); assert.deepStrictEqual(p.errs, []);
});
