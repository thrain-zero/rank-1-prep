/* The GATE study plan: the days are shared out correctly for every date, number of hours and amount of open work, and the page keeps what is ticked. */
const { schedule } = require('../gate-cse/js/plan.js'), { SUBJECTS, APT } = require('../gate-cse/data/plan.js'), { test, assert, open, opts } = require('./browser.js');
const gate = o => open({ page: 'gate-cse/index.html', ...o }), full = SUBJECTS.map(s => ({ id: s.id, core: s.h[0], full: s.h[1] })), ga = { core: APT.h[0], full: APT.h[1] };
test('the subjects are in an order that respects what they need', () => {
  const seen = new Set(), ids = SUBJECTS.map(s => s.id); assert.strictEqual(new Set(ids).size, ids.length);
  for (const s of SUBJECTS) { s.need.forEach(x => assert.ok(seen.has(x), `${s.id} needs ${x} first`)); seen.add(s.id); assert.ok(s.h[0] <= s.h[1] && s.m[0] <= s.m[1]); assert.ok(s.on || s.t.some(x => x[0] === '*')); }
});
test('the days are shared out without gaps, overlaps or work after the exam', () => {
  for (let d = 0; d <= 60; d++) for (const H of [2, 3, 4, 6, 8, 10]) for (const S of [full, full.slice(5), full.slice(-1), []]) {
    const R = schedule(d, H, S, ga), id = `${d} days, ${H} h, ${S.length} subjects`; assert.strictEqual(R.learn + R.rev + R.rest, d, id); if (d > 2) assert.ok(R.rev >= 1 && R.learn >= 1, id); if (!R.learn) { assert.strictEqual(R.blocks.length, 0); continue; }
    assert.strictEqual(R.blocks.length, S.length, id); let at = 0; for (const b of R.blocks) { assert.ok(b.from <= b.to && b.from >= at && b.from <= at + 2 && b.to < R.learn, id + JSON.stringify(b)); at = b.to; }
    const sum = R.blocks.reduce((a, b) => a + b.h, 0) + R.gaDay * R.work; assert.ok(sum <= R.all + 1e-6, id + ': more hours than there are'); assert.ok(R.gaDay < H || !S.length, id); if (R.fit < 2) assert.ok(Math.abs(sum - R.all) < 1e-6, id + ': hours left unused'); else assert.ok(Math.abs(sum - R.most) < 1e-6, id);
    R.blocks.forEach((b, i) => { if (R.fit >= 1) assert.ok(b.h >= S[i].core - 1e-9 && b.h <= S[i].full + 1e-9, id); });
  }
});
test('hours and ticks are kept, change the dates, and join with another copy', opts, async () => {
  const p = await gate({ viewport: { width: 360, height: 760 } }); await p.go('plan'); const a = await p.textContent('#ps-cn small'); await p.click('#phs [data-h="10"]'); assert.strictEqual(await p.getAttribute('#phs [data-h="10"]', 'aria-pressed'), 'true');
  const n = await p.evaluate(() => daysLeft()); if (n > 20) assert.notStrictEqual(await p.textContent('#ps-cn small'), a); await p.click('#ps-dl summary'); await p.click('#ps-dl [data-t="dl:0"]'); assert.match(await p.textContent('#ps-dl summary'), /1 of 6/); assert.ok(await p.evaluate(() => document.querySelector('#ps-dl details').open)); await p.click('#ps-dl [data-t="dl"]'); assert.match(await p.textContent('#ps-dl small'), /Done/); assert.ok(await p.isDisabled('#ps-dl [data-t="dl:3"]')); await p.click('#ps-dl [data-t="dl"]'); assert.match(await p.textContent('#ps-dl summary'), /1 of 6/);
  await p.reload(); assert.match(await p.textContent('#ps-dl summary'), /1 of 6/); assert.strictEqual(await p.evaluate(() => P.plan.h[0]), 10);
  assert.deepStrictEqual(await p.evaluate(() => { const o = merge({ plan: { h: [4, 5], done: { os: [1, 9], 'cd:2': [1, 3] } } }, { plan: { h: [8, 7], done: { os: [0, 4], 'cd:2': [0, 6], '<b>': [1, 1], constructor: [1, 'x'] } } }), r = merge(JSON.parse(JSON.stringify(o)), null); return [o.plan, r.plan.h, merge(null, { plan: 7 }).plan, merge(null, {}).plan]; }), [{ done: { os: [1, 9], 'cd:2': [0, 6] }, h: [8, 7] }, [8, 7], { done: {} }, { done: {} }]);
  await p.evaluate(() => { P.lv.trace = [1, 1, 0]; save(); route(); }); assert.match(await p.textContent('#ps-c summary'), /1 of \d+ stops/); await p.go(''); assert.strictEqual(await p.locator('.tdy li').count() > 0 || await p.evaluate(() => daysLeft()) < 12, true); assert.deepStrictEqual(p.errs, []); await p.context().close();
});
test('the plan reads well on every day up to the exam and after it', opts, async () => {
  const p = await gate(); await p.go('plan'); const bad = await p.evaluate(() => { const out = [], R = Date, real = new Date(2027, 1, 6, 12).getTime(); for (let i = -45; i <= 3; i++) { const now = real + i * 864e5; window.Date = class extends R { constructor(...a) { a.length ? super(...a) : super(now); } static now() { return now; } }; planPage(); const t = document.querySelector('#app').textContent; if (/undefined|NaN|Infinity|Invalid/.test(t)) out.push(i + ': ' + t.match(/.{20}(undefined|NaN|Infinity|Invalid).{20}/)[0]); if (i === 0 && !/Leave no MSQ/.test(t)) out.push('exam day'); if (i === -1 && !/No new topics/.test(t)) out.push('day before'); home(); if (/undefined|NaN/.test(document.querySelector('#app').textContent)) out.push('home ' + i); } window.Date = R; return out; }); assert.deepStrictEqual(bad, []); assert.deepStrictEqual(p.errs, []); await p.context().close();
});
