/* Signing in and syncing: the real worker and database run in Miniflare, two browsers talk to it, and Google is played by the test.
   Skipped when Miniflare is not installed. Set MINIFLARE to its folder if it is elsewhere. */
const { test, assert, fs, open, opts } = require('./browser.js'), path = require('path'), C = require('crypto'), R = path.join(__dirname, '..');
let MF; try { MF = require(process.env.MINIFLARE || 'miniflare').Miniflare; } catch (e) {}
const CLIENT = 'test.apps.googleusercontent.com', ORIGIN = 'https://site.test', KP = C.generateKeyPairSync('rsa', { modulusLength: 2048 }), BAD = C.generateKeyPairSync('rsa', { modulusLength: 2048 });
const b64 = x => Buffer.from(typeof x === 'string' ? x : JSON.stringify(x)).toString('base64url'), jwt = (sub, o = {}, key = KP.privateKey, head = {}) => { const n = Math.floor(Date.now() / 1000), t = b64({ alg: 'RS256', kid: 'k1', ...head }) + '.' + b64({ iss: 'https://accounts.google.com', aud: CLIENT, sub, iat: n, exp: n + 3600, email: `u${sub}@example.com`, name: `Person ${sub}`, picture: 'https://pic.test', ...o }); return t + '.' + C.sign('sha256', Buffer.from(t), key).toString('base64url'); };
let mf, api; const boot = async () => { if (mf) return; mf = new MF({ modules: true, script: fs.readFileSync(path.join(R, 'worker/worker.js'), 'utf8'), compatibilityDate: '2026-01-01', d1Databases: ['DB'], bindings: { CLIENT_ID: CLIENT, ORIGIN }, outboundService: () => new Response(JSON.stringify({ keys: [{ ...KP.publicKey.export({ format: 'jwk' }), kid: 'k1' }] }), { headers: { 'cache-control': 'max-age=100' } }) }); const db = await mf.getD1Database('DB'); for (const s of fs.readFileSync(path.join(R, 'worker/schema.sql'), 'utf8').split(';').map(x => x.trim()).filter(Boolean)) await db.prepare(s).run(); api = String(await mf.ready).replace(/\/$/, ''); };
test.after(() => mf?.dispose());
const wopts = { skip: MF ? false : 'Miniflare is not installed' }, both = { skip: opts.skip || wopts.skip };
const req = async (m, p, token, body, rev) => { const h = {}; if (token) h.authorization = 'Bearer ' + token; if (rev !== undefined) h['if-match'] = String(rev); const r = await fetch(api + p, { method: m, body, headers: h }); return { s: r.status, ...await r.json() }; };

test('the service accepts only good Google tokens', wopts, async () => {
  await boot(); const n = Math.floor(Date.now() / 1000), p = jwt('1').split('.');
  for (const t of ['', 'x', 'a.b.c', jwt('1', { aud: 'other' }), jwt('1', { iss: 'https://evil.test' }), jwt('1', { exp: n - 5 }), jwt('1', { iat: n + 4000 }), jwt('x'), jwt('1', {}, BAD.privateKey), jwt('1', {}, KP.privateKey, { alg: 'none' }), jwt('1', {}, KP.privateKey, { kid: 'k2' }), [p[0], jwt('2').split('.')[1], p[2]].join('.')]) assert.strictEqual((await req('POST', '/session', '', t)).s, 401, t.slice(0, 40));
  const r = await req('POST', '/session', '', jwt('1')); assert.strictEqual(r.s, 200); assert.match(r.token, /^[0-9a-f]{64}$/);
  const db = await mf.getD1Database('DB'), all = JSON.stringify((await db.prepare('SELECT * FROM sessions').all()).results); assert.ok(!all.includes(r.token) && !all.includes('example.com'));
});
test('name and email are kept only for the site that says so, are renewed, and go with the account', wopts, async () => {
  await boot(); const db = await mf.getD1Database('DB'), who = async u => (await db.prepare('SELECT * FROM people WHERE user = ?').bind(u).all()).results; await req('POST', '/session', '', jwt('41')); assert.deepStrictEqual(await who('41'), []); // a page opened before the change
  await req('POST', '/session?profile=1', '', jwt('41')); const [a] = await who('41'); assert.deepStrictEqual([a.email, a.name, a.first], ['u41@example.com', 'Person 41', a.last]); assert.ok(!JSON.stringify(a).includes('pic.test'));
  const { token } = await req('POST', '/session?profile=1', '', jwt('41', { name: "New'); DROP TABLE people;--", email: undefined })); const [b] = await who('41'); assert.deepStrictEqual([b.email, b.name, b.first], ['', "New'); DROP TABLE people;--", a.first]);
  await req('POST', '/session?profile=1', '', jwt('41', {}, BAD.privateKey)); assert.strictEqual((await who('41'))[0].name, b.name); await req('POST', '/session?profile=1', '', jwt('42')); await req('DELETE', '/account', token); assert.deepStrictEqual([(await who('41')).length, (await who('42')).length], [0, 1]);
});
test('the service keeps people apart, orders the saves, and deletes', wopts, async () => {
  await boot(); const a = (await req('POST', '/session', '', jwt('11'))).token, a2 = (await req('POST', '/session', '', jwt('11'))).token, b = (await req('POST', '/session', '', jwt('12'))).token;
  for (const t of ['', 'f'.repeat(64), "' OR 1=1"]) for (const [m, p] of [['GET', '/progress'], ['PUT', '/progress'], ['DELETE', '/account']]) assert.strictEqual((await req(m, p, t, m === 'PUT' ? '{}' : undefined, 0)).s, 401);
  assert.deepStrictEqual(await req('GET', '/progress', a), { s: 200, rev: 0, data: null }); assert.strictEqual((await req('PUT', '/progress', a, '{"n":1}', 0)).rev, 1);
  assert.deepStrictEqual(await req('PUT', '/progress', a2, '{"n":2}', 0), { s: 409, rev: 1, data: '{"n":1}' }); assert.strictEqual((await req('PUT', '/progress', a2, '{"n":2}', 1)).rev, 2); assert.strictEqual((await req('PUT', '/progress', a, '{"n":3}', 1)).s, 409);
  assert.strictEqual((await req('GET', '/progress', b)).data, null); for (const x of ['', '[]', '7', '{', 'null']) assert.strictEqual((await req('PUT', '/progress', b, x, 0)).s, 400); assert.strictEqual((await req('PUT', '/progress', b, '{}')).s, 400); assert.strictEqual((await req('PUT', '/progress', b, JSON.stringify({ x: 'y'.repeat(800000) }), 0)).s, 413);
  await req('DELETE', '/session', a2); assert.strictEqual((await req('GET', '/progress', a2)).s, 401); assert.strictEqual((await req('GET', '/progress', a)).rev, 2); await req('DELETE', '/account', a); assert.strictEqual((await req('GET', '/progress', a)).s, 401);
  assert.strictEqual((await req('GET', '/progress', (await req('POST', '/session', '', jwt('11'))).token)).data, null);
  const o = await fetch(api + '/progress', { method: 'OPTIONS' }); assert.strictEqual(o.status, 204); assert.strictEqual(o.headers.get('access-control-allow-origin'), ORIGIN);
});

/* a browser with the client ID filled in, the worker behind its real address, and a stand-in for Google's button */
const net = { down: false, calls: 0 };
const wire = async p => {
  const c = p.context(); await c.route('**/js/sync.js', r => { const s = fs.readFileSync(path.join(R, 'js/sync.js'), 'utf8'), t = s.replace(/CLIENT = '[^']*'/, `CLIENT = '${CLIENT}'`).replace('FIRST = 5000', 'FIRST = 50').replace('GAP = 120000', 'GAP = 300'); assert.ok(t.includes(CLIENT) && t.includes('FIRST = 50,') && t.includes('GAP = 300')); r.fulfill({ contentType: 'text/javascript', body: t }); });
  await c.route('https://rank-1-prep-sync.*/**', async r => { if (net.down) return r.abort(); net.calls++; const q = r.request(), h = {}; for (const k of ['authorization', 'if-match']) if (q.headers()[k]) h[k] = q.headers()[k]; const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, if-match, content-type', 'access-control-allow-methods': 'GET, PUT, POST, DELETE' }; if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors }); const x = await fetch(api + new URL(q.url()).pathname + new URL(q.url()).search, { method: q.method(), headers: h, body: q.postData() || undefined }); await r.fulfill({ status: x.status, headers: { ...cors, 'content-type': 'application/json' }, body: await x.text() }).catch(() => {}); });
  await c.route('https://accounts.google.com/**', r => r.fulfill({ contentType: 'text/javascript', body: 'window.google={accounts:{id:{initialize(o){window.cb=o.callback},renderButton(e){e.innerHTML="<button id=fake>Sign in with Google</button>"}}}}' })); return p;
};
const login = async (p, sub) => { await p.go('progress'); await p.waitForSelector('#fake'); await p.evaluate(t => cb({ credential: t }), jwt(sub)); await p.waitForFunction(() => /Last synced/.test(document.querySelector('#gsn')?.textContent)); };
const lv = (p, t) => p.evaluate(([t]) => { P.lv[t] = [1, 1, 0]; P.n++; save(); }, [t]), has = (p, t) => p.waitForFunction(t => !!(P.lv[t] || [])[1], t), stored = async sub => { const t = (await req('POST', '/session', '', jwt(sub))).token, r = await req('GET', '/progress', t); return r.data ? JSON.parse(r.data) : null; }, until = async f => { for (let i = 0; i < 100; i++) { if (await f()) return; await new Promise(r => setTimeout(r, 50)); } assert.fail('waited too long: ' + f); };
const see = (p, v) => p.evaluate(x => { Object.defineProperty(document, 'hidden', { value: !x, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }, v);

test('two devices end up with the same progress, whichever saves first', both, async () => {
  await boot(); const a = await wire(await open()), b = await wire(await open()); await a.go(''); await lv(a, 'dir'); await b.go(''); await lv(b, 'ineq'); await b.evaluate(() => { P.days['2026-12-20'] = { zzzzzzzz: 500 }; P.mist['g:dir:2:99'] = [1, 5]; });
  await login(a, '21'); await login(b, '21'); await has(b, 'dir'); await until(async () => (await stored('21'))?.lv.ineq); await lv(a, 'series'); await has(a, 'ineq'); await until(async () => (await stored('21')).lv.series);
  await a.reload(); await has(a, 'ineq'); assert.deepStrictEqual(await a.evaluate(() => [P.days['2026-12-20'].zzzzzzzz, P.mist['g:dir:2:99']]), [500, [1, 5]]);
  await b.reload(); await has(b, 'series'); const s = await stored('21'); assert.ok(s.lv.dir && s.lv.ineq && s.lv.series && !JSON.stringify(s).includes('example.com')); assert.match(await a.textContent('#gsm'), /u21@example.com/); assert.strictEqual((await (await mf.getD1Database('DB')).prepare('SELECT name FROM people WHERE user = ?').bind('21').first()).name, 'Person 21'); assert.deepStrictEqual([...a.errs, ...b.errs], []);
});
test('no connection: practice goes on, and is sent later', both, async () => {
  await boot(); const a = await wire(await open()); await login(a, '22'); net.down = true; await lv(a, 'dir'); await a.waitForFunction(() => /waiting for a connection/.test(document.querySelector('#gsn').textContent)); await a.reload(); assert.ok(await a.evaluate(() => P.lv.dir[1])); net.down = false; await a.evaluate(() => dispatchEvent(new Event('online'))); await until(async () => (await stored('22'))?.lv.dir); assert.deepStrictEqual(a.errs, []);
});
test('a set and its report are never redrawn by news from another device', both, async () => {
  await boot(); const a = await wire(await open()), b = await wire(await open()); await login(a, '23'); await login(b, '23'); await a.go('mistakes');
  await a.evaluate(() => round({ t: 'dir', l: 2, keys: ['n:dir:2:1', 'n:dir:2:2'], title: 'T', kind: 'drill', quit() {}, again() {} })); await a.evaluate(() => { document.querySelector('#app').firstElementChild.id = 'mark'; }); await lv(b, 'ineq'); await until(async () => (await stored('23'))?.lv.ineq); await a.evaluate(() => save()); await a.evaluate(() => dispatchEvent(new Event('online'))); await has(a, 'ineq'); assert.ok(await a.$('#mark'));
  await a.evaluate(() => { busy = false; }); await lv(b, 'series'); await until(async () => (await stored('23')).lv.series); await a.evaluate(() => dispatchEvent(new Event('online'))); await has(a, 'series'); assert.ok(await a.$('#mark')); assert.deepStrictEqual(a.errs, []); // the same place holds the report after the set
});
test('two people on one computer do not mix', both, async () => {
  await boot(); const a = await wire(await open()); await login(a, '24'); await lv(a, 'dir'); await until(async () => (await stored('24'))?.lv.dir); await a.click('#gso'); await a.waitForSelector('#fake'); assert.match(await a.textContent('#gsn'), /still in this browser/); await lv(a, 'ineq'); const tab = await a.context().newPage(); await tab.goto(a.url()); await has(tab, 'ineq');
  await login(a, '25'); assert.match(await a.textContent('#gsn'), /different account/); assert.deepStrictEqual(await a.evaluate(() => P.lv), {}); await tab.waitForFunction(() => typeof P === 'object' && !P.lv.dir); await a.waitForTimeout(600); await a.reload(); await a.waitForTimeout(300); assert.deepStrictEqual(await a.evaluate(() => P.lv), {}); assert.deepStrictEqual((await stored('25'))?.lv || {}, {});
  await a.click('#gso'); await login(a, '24'); await has(a, 'ineq'); assert.ok(await a.evaluate(() => P.lv.dir[1])); await until(async () => (await stored('24')).lv.ineq); assert.deepStrictEqual(a.errs, []);
});
test('leaving the page sends, coming back fetches, delete removes, and a dead session asks to sign in', both, async () => {
  await boot(); const a = await wire(await open()), b = await wire(await open()); await login(a, '26'); await login(b, '26'); await a.evaluate(() => { P.lv.dir = [1, 1, 0]; }); await see(a, false); await until(async () => (await stored('26'))?.lv.dir);
  await b.evaluate(() => { Date.now = (n => () => n() + 60000)(Date.now.bind(Date)); }); await see(b, true); await has(b, 'dir'); await see(a, true);
  await a.click('#gsd'); assert.match(await a.textContent('#gsd'), /Tap again/); await a.click('#gsd'); await a.waitForSelector('#fake'); assert.match(await a.textContent('#gsn'), /synced copy is deleted/); assert.strictEqual(await stored('26'), null); assert.ok(await a.evaluate(() => P.lv.dir[1]));
  await lv(b, 'ineq'); await b.waitForFunction(() => /Sign in again/.test(document.querySelector('#gsn').textContent)); assert.deepStrictEqual([...a.errs, ...b.errs], []);
});
test('an old open tab never overwrites a record from a newer site', both, async () => {
  await boot(); const t = (await req('POST', '/session', '', jwt('27'))).token, text = '{"v":999999,"lv":{"newstop":[1,1,1]}}'; await req('PUT', '/progress', t, text, 0); const a = await wire(await open()); await a.go('progress'); await a.waitForSelector('#fake'); await a.evaluate(t => cb({ credential: t }), jwt('27')); await a.waitForFunction(() => /Reload this page/.test(document.querySelector('#gsn').textContent)); await lv(a, 'dir'); await a.waitForTimeout(700); assert.strictEqual((await req('GET', '/progress', t)).data, text);
});
test('nothing is sent and nothing is shown to people who do not sign in', both, async () => {
  await boot(); const a = await wire(await open()); net.calls = 0; await a.go(''); await lv(a, 'dir'); await a.waitForTimeout(500); assert.strictEqual(net.calls, 0); await a.go('progress'); await a.waitForSelector('#fake'); assert.strictEqual(net.calls, 0); assert.ok(await a.$('#sf')); assert.ok(await a.$('#rf'));
  const n = await open(); await n.context().route('**/js/sync.js', r => r.abort()); await n.go('progress'); assert.ok(await n.$('#sf')); await n.evaluate(() => { P.n = 5; save(); }); await n.waitForTimeout(900); assert.deepStrictEqual([...a.errs, ...n.errs], []); // the file missing altogether
});
test('the progress page fits a small phone, signed in and out', both, async () => {
  await boot(); const a = await wire(await open({ viewport: { width: 320, height: 700 } })); await a.go('progress'); await a.waitForSelector('#fake'); const fits = () => a.evaluate(() => document.documentElement.scrollWidth <= innerWidth); assert.ok(await fits()); if (process.env.SHOTS) await a.screenshot({ path: process.env.SHOTS + '/out.png' }); await login(a, '28'); assert.ok(await fits()); if (process.env.SHOTS) { await a.setViewportSize({ width: 1100, height: 700 }); await a.screenshot({ path: process.env.SHOTS + '/in.png' }); }
});
