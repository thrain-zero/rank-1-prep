/* The daily goal and the time on the site. The browser clock is moved by hand, so hours pass in a moment. */
const { test, assert, fs, open, opts } = require('./browser.js');
const at = async (when, o) => { const p = await open({ timezoneId: 'Asia/Kolkata', ...o }); await p.clock.install({ time: new Date(when) }); return p; };
const sec = p => p.evaluate(() => spent()), run = (p, s) => p.clock.runFor(s * 1000), near = (a, b, d = 3) => assert.ok(Math.abs(a - b) <= d, `${a} is not near ${b}`);
const awake = async (p, min) => { for (let i = 0; i < min; i++) { await p.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'Shift' }))); await run(p, 60); } };
const hide = (p, v) => p.evaluate(x => { Object.defineProperty(document, 'hidden', { value: x, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }, v);
const go = async (p, h) => { await p.evaluate(x => nav(x), h); await run(p, 1); };

test('time counts on every page and in a round, and stops when hidden, idle or asleep', opts, async () => {
  const p = await at('2026-12-25T10:00:00+05:30'); await p.go(''); await awake(p, 2); near(await sec(p), 120); await go(p, 'dir'); await awake(p, 1); near(await sec(p), 180);
  await p.evaluate(() => round({ t: 'dir', l: 2, keys: ['n:dir:2:1', 'n:dir:2:2'], title: 'T', kind: 'drill', quit() {}, again() {} })); await awake(p, 1); near(await sec(p), 240);
  await hide(p, true); await run(p, 900); near(await sec(p), 240); await hide(p, false); await awake(p, 1); near(await sec(p), 300);
  await p.clock.fastForward(3600e3); near(await sec(p), 304, 8);                                       // the computer slept for an hour
  const a = await sec(p); await p.evaluate(() => { clearInterval(ticker); dispatchEvent(new KeyboardEvent('keydown', { key: 'Shift' })); }); await run(p, 660); near(await sec(p), a + 600, 6); // in a set: 10 minutes without a touch
  await go(p, 'reasoning'); const b = await sec(p); await p.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'Shift' }))); await run(p, 360); near(await sec(p), b + 300, 6); assert.deepStrictEqual(p.errs, []);
});
test('the goal is set, changed, typed and removed, and stays after a reload', opts, async () => {
  const p = await at('2026-12-25T10:00:00+05:30'); await p.go(''); assert.match(await p.textContent('.tday'), /How much time will you give each day/); await p.click('.tday [data-g="30"]'); assert.match(await p.textContent('.tday'), /of 30 min today/); assert.match(await p.textContent('#td'), /of 30 min/);
  await p.click('.tday a[href="#time"]'); await p.waitForSelector('#own'); await p.click('[data-g="120"]'); assert.match(await p.textContent('#gn'), /2 h a day/); assert.strictEqual(await p.getAttribute('[data-g="120"]', 'aria-pressed'), 'true');
  for (const bad of ['', '3', '2000', '-5']) { await p.fill('#gm', bad); await p.click('#own .btn'); assert.match(await p.textContent('#gn'), /Type a number/); assert.strictEqual(await p.evaluate(() => goalNow()), 120); }
  await p.fill('#gm', '95'); await p.press('#gm', 'Enter'); assert.match(await p.textContent('#td'), /of 1 h 35 min/); await p.reload(); assert.strictEqual(await p.evaluate(() => goalNow()), 95); assert.match(await p.textContent('#td'), /of 1 h 35 min/);
  await p.click('[data-g="0"]'); assert.strictEqual(await p.evaluate(() => goalNow()), 0); assert.match(await p.textContent('#td'), /0 min today/); assert.deepStrictEqual(p.errs, []);
});
test('the page shows the time while it runs, and marks the goal when it is reached', opts, async () => {
  const p = await at('2026-12-25T10:00:00+05:30'); await p.go('time'); await p.fill('#gm', '5'); await p.click('#own .btn'); await p.fill('#gm', '77'); await awake(p, 3); await run(p, 5); assert.match(await p.textContent('#tdb'), /3 min.*2 min to go/); assert.match(await p.textContent('#d0'), /3 min/); assert.strictEqual(await p.inputValue('#gm'), '77');
  await awake(p, 3); assert.match(await p.textContent('#tdb'), /Goal reached/); assert.match(await p.textContent('#td'), /✓/); assert.match(await p.textContent('#d0'), /✓/); await go(p, ''); await go(p, 'time'); assert.match(await p.textContent('.tsum'), /1day in a row/);
});
test('midnight starts a new day, and a changed goal leaves past days alone', opts, async () => {
  const p = await at('2026-12-25T23:55:00+05:30'); await p.go('time'); await p.fill('#gm', '5'); await p.click('#own .btn'); await awake(p, 8); const d = await p.evaluate(() => [spent('2026-12-25'), spent('2026-12-26')]); near(d[0], 300, 5); near(d[1], 180, 5);
  await p.evaluate(() => { P.days['2026-12-25'][device] = 301; }); await p.click('[data-g="360"]'); assert.deepStrictEqual(await p.evaluate(() => [met(dayBack(1)), met(dayBack(0)), streak(), goalOn(dayBack(1)), goalOn(dayBack(0))]), [true, false, 1, 5, 360]); assert.match(await p.textContent('.dys'), /Today.*Yesterday/);
});
test('time survives a reload, a cleared localStorage and a new device, and is never counted twice', opts, async () => {
  const p = await at('2026-12-25T10:00:00+05:30'); await p.go(''); await p.evaluate(() => setGoal(60)); await awake(p, 4); await p.reload(); near(await sec(p), 240, 12);
  await awake(p, 1); await hide(p, true); await run(p, 2); await p.waitForTimeout(200); const t = await sec(p), text = await p.evaluate(() => fileText()); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForFunction(x => spent() >= x, t); near(await sec(p), t, 2);
  await p.evaluate(x => { restore(x); restore(x); }, text); near(await sec(p), t, 2);
  const n = await at('2026-12-25T18:00:00+05:30'); await n.go('progress'); await awake(n, 2); await n.evaluate(x => { restore(x); restore(x); }, text); near(await sec(n), t + 120, 4); assert.strictEqual(await n.evaluate(() => goalNow()), 60);
});
test('two open tabs share one count', opts, async () => {
  const p = await open(); await p.go(''); await p.evaluate(() => { P.days[dayKey()] = { [device]: 100 }; save(); }); const q = await p.context().newPage(); await q.goto(p.url()); assert.ok(await sec(q) >= 100 && await sec(q) < 104);
  await q.evaluate(() => { P.days[dayKey()][device] = 200; setGoal(90); }); await p.waitForFunction(() => spent() >= 200 && goalNow() === 90); assert.match(await p.textContent('#td'), /3 min of 1 h 30 min/); assert.ok(await sec(p) < 206);
});
test('bad goals and days in a file are dropped, and long records stay small', opts, async () => {
  const p = await at('2026-12-25T10:00:00+05:30'); await p.go('time'); const r = await p.evaluate(() => {
    const g = [[60, 1e12], [60, 1e12], [-5, 5], [3, 6], ['<b>', 7], [1e9, 8], [60, 9e15], null, 'x'], days = { '2026-12-24': { aaaaaaaa: 50, '<img>': 9, bbbbbbbb: 'x', cccccccc: 1e9, dddddddd: -4 }, '2026-02-31': { aaaaaaaa: 9 }, '2026-19-39': { aaaaaaaa: 9 }, '2099-01-01': { aaaaaaaa: 9 }, __proto__: { x: 1 }, '<img>': {}, '2026-12-23': null };
    restore(JSON.stringify({ app: 'rank-1-prep', progress: { goals: g, days } })); const a = JSON.stringify([P.goals, P.days['2026-12-24'], Object.keys(P.days).filter(k => k !== dayKey())]); restore('{"app":"rank-1-prep","progress":{"goals":7,"days":"x"}}'); route();
    const many = {}; for (let i = 0; i < 400; i++) many[dayKey(dayBack(i))] = { aaaaaaaa: 60 }; const m = merge({ days: many }, null); return [a, Object.keys(m.days).length, !!m.days[dayKey()], JSON.stringify(merge(P, blank())) === JSON.stringify(merge(blank(), P))]; });
  assert.deepStrictEqual(r, [JSON.stringify([[[60, 1e12]], { aaaaaaaa: 50, cccccccc: 86400 }, ['2026-12-24']]), 120, true, true]); assert.match(await p.textContent('.dys'), /Yesterday.*24 h/); assert.deepStrictEqual(p.errs, []);
});
test('a full record fits a small phone', opts, async () => {
  const p = await at('2026-12-25T10:00:00+05:30', { viewport: { width: 320, height: 700 }, isMobile: true, hasTouch: true }); await p.go('time'); await p.evaluate(() => { P.goals = [[155, 1e12]]; for (let i = 0; i < 40; i++) P.days[dayKey(dayBack(i))] = { aaaaaaaa: (i * 2777) % 50000 + 35000 }; route(); });
  for (const h of ['time', '', 'progress']) { await go(p, h); if (h === 'time') await p.click('details summary'); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), h); } assert.strictEqual(await p.evaluate(() => { nav('time'); route(); return document.querySelectorAll('.dys .ro').length; }), 40);
});
