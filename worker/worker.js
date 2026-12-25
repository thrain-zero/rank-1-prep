/* Sync service: keeps one progress record for each signed-in person. Cloudflare Worker with a D1 database (worker/schema.sql).
   Bindings: DB, CLIENT_ID (the Google web client ID), ORIGIN (the site, such as https://name.github.io).
   Stored: Google's account number, the progress, and the name and email of the person. None of it is logged.

   POST   /session   Google's token in the body  -> { token, user }   sign in. Name and email are kept only with ?profile=1,
                     which the site sends since its privacy page says so
   DELETE /session                               sign this device out
   GET    /progress                              -> { rev, data }     data is null when nothing is saved yet
   PUT    /progress  If-Match: rev, progress in the body -> { rev }, or 409 with { rev, data } when another device saved first
   DELETE /account                               deletes everything about the person and signs every device out */
const MAX = 700000, DAY = 864e5, LIFE = 180 * DAY, DEVICES = 20;
const enc = new TextEncoder(), hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const sha = async s => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
const b64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const part = s => JSON.parse(new TextDecoder().decode(b64(s)));

let keys = null, until = 0;                                 // Google's public keys, kept for as long as Google allows
async function googleKey(kid) {
  if (!keys || Date.now() > until) {
    const r = await fetch('https://www.googleapis.com/oauth2/v3/certs'); if (!r.ok) throw Error('Google keys: ' + r.status);
    keys = (await r.json()).keys; until = Date.now() + 1000 * (+(r.headers.get('cache-control') || '').match(/max-age=(\d+)/)?.[1] || 300);
  }
  return keys.find(k => k.kid === kid);
}
async function googleUser(jwt, client) {                    // what Google says about the person, or null when the token is not good
  const p = jwt.split('.'); if (p.length !== 3) return null; let head, body, sig;
  try { head = part(p[0]); body = part(p[1]); sig = b64(p[2]); } catch (e) { return null; }
  if (head?.alg !== 'RS256' || !client || body?.aud !== client || !['accounts.google.com', 'https://accounts.google.com'].includes(body.iss)) return null;
  const now = Date.now() / 1000; if (!(body.exp > now) || !(body.iat < now + 300) || !/^\d{1,255}$/.test(body.sub)) return null;
  const jwk = await googleKey(head.kid); if (!jwk) return null;
  const key = await crypto.subtle.importKey('jwk', { kty: jwk.kty, n: jwk.n, e: jwk.e }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  return await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, sig, enc.encode(p[0] + '.' + p[1])) ? body : null;
}

async function handle(req, env, say) {
  const at = `${req.method} ${new URL(req.url).pathname}`, db = env.DB, now = Date.now();
  if (+req.headers.get('content-length') > MAX) return say(413);
  if (at === 'POST /session') {
    const who = await googleUser((await req.text()).slice(0, 8000), env.CLIENT_ID); if (!who) return say(401);
    const user = who.sub, text = (x, n) => typeof x === 'string' ? x.slice(0, n) : '';
    const token = hex(crypto.getRandomValues(new Uint8Array(32)));
    await db.batch([
      db.prepare('INSERT INTO sessions (hash, user, at) VALUES (?, ?, ?)').bind(await sha(token), user, now),
      db.prepare('DELETE FROM sessions WHERE user = ?1 AND (at < ?2 OR hash NOT IN (SELECT hash FROM sessions WHERE user = ?1 ORDER BY at DESC LIMIT ?3))').bind(user, now - LIFE, DEVICES),
      ...new URL(req.url).searchParams.get('profile') === '1' ? [db.prepare('INSERT INTO people (user, email, name, first, last) VALUES (?1, ?2, ?3, ?4, ?4) ON CONFLICT (user) DO UPDATE SET email = ?2, name = ?3, last = ?4').bind(user, text(who.email, 320), text(who.name, 200), now)] : []]);
    return say(200, { token, user: (await sha('user:' + user)).slice(0, 16) });
  }
  const token = (req.headers.get('authorization') || '').match(/^Bearer ([0-9a-f]{64})$/)?.[1]; if (!token) return say(401);
  const hash = await sha(token), s = await db.prepare('SELECT user, at FROM sessions WHERE hash = ? AND at > ?').bind(hash, now - LIFE).first(); if (!s) return say(401);
  if (now - s.at > 7 * DAY) await db.prepare('UPDATE sessions SET at = ? WHERE hash = ?').bind(now, hash).run(); // a device in use stays signed in
  const saved = async () => await db.prepare('SELECT rev, data FROM progress WHERE user = ?').bind(s.user).first() || { rev: 0, data: null };
  if (at === 'GET /progress') return say(200, await saved());
  if (at === 'PUT /progress') {
    const rev = Number(req.headers.get('if-match') ?? NaN), text = await req.text(); if (!Number.isSafeInteger(rev) || rev < 0) return say(400); if (enc.encode(text).length > MAX) return say(413);
    try { const x = JSON.parse(text); if (!x || typeof x !== 'object' || Array.isArray(x)) return say(400); } catch (e) { return say(400); }
    const r = rev ? await db.prepare('UPDATE progress SET data = ?, rev = rev + 1, at = ? WHERE user = ? AND rev = ?').bind(text, now, s.user, rev).run()
      : await db.prepare('INSERT INTO progress (user, rev, data, at) VALUES (?, 1, ?, ?) ON CONFLICT DO NOTHING').bind(s.user, text, now).run();
    return r.meta.changes ? say(200, { rev: rev + 1 }) : say(409, await saved());
  }
  if (at === 'DELETE /session') { await db.prepare('DELETE FROM sessions WHERE hash = ?').bind(hash).run(); return say(200); }
  if (at === 'DELETE /account') { await db.batch([db.prepare('DELETE FROM progress WHERE user = ?').bind(s.user), db.prepare('DELETE FROM sessions WHERE user = ?').bind(s.user), db.prepare('DELETE FROM people WHERE user = ?').bind(s.user)]); return say(200); }
  return say(404);
}
export default {
  async fetch(req, env) {
    const cors = { 'access-control-allow-origin': env.ORIGIN, 'access-control-allow-methods': 'GET, POST, PUT, DELETE', 'access-control-allow-headers': 'authorization, content-type, if-match', 'access-control-max-age': '86400', 'cache-control': 'no-store' };
    const say = (status, x = {}) => new Response(JSON.stringify(x), { status, headers: { ...cors, 'content-type': 'application/json' } });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    try { return await handle(req, env, say); } catch (e) { console.error(String(e)); return say(503); } // also when the free daily limit is used up
  }
};
