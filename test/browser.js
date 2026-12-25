/* Opens the site in a real browser for the tests. Skipped when Playwright is not installed. Set CHROME to use a browser that is already there. */
const test = require('node:test'), assert = require('node:assert'), http = require('http'), fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
let pw; try { pw = require(process.env.PLAYWRIGHT || 'playwright'); } catch (e) {}
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }; let srv, b, base;
let ready; const open = async ({ page = '', ...o } = {}) => { await (ready = ready || start()); const c = await b.newContext({ viewport: { width: 1100, height: 800 }, acceptDownloads: true, ...o }), p = (await c.route('https://accounts.google.com/**', r => r.abort()), await c.newPage()), errs = []; p.on('pageerror', e => errs.push(e.message)); p.errs = errs; p.go = async h => { await p.goto(base + page + '#' + h); await p.waitForTimeout(80); }; return p; };
const opts = { skip: pw ? false : 'Playwright is not installed' };
const start = async () => { srv = http.createServer((q, s) => fs.readFile(path.join(R, q.url === '/' ? 'index.html' : q.url.split('?')[0]), (e, d) => { s.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(q.url)] || 'text/html' }); s.end(d); })); await new Promise(r => srv.listen(0, r)); base = `http://localhost:${srv.address().port}/`; b = await pw.chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] }); };
test.after(async () => { await b?.close(); srv?.close(); });
module.exports = { test, assert, fs, open, opts, right: (p, k) => p.evaluate(x => fromKey(x).a, k) };
