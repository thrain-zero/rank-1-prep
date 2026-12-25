/* Progress on all devices, for people who sign in with Google. The service is worker/worker.js.
   This file loads last and stands alone: it adds a sign-in box to the home page, a box to the Progress page and the page #delete-data, and it listens to save(). Without it, or without a
   connection, the rest of the site works as before. Progress is always saved in the browser first, and copies are joined with merge(). */
(() => {
  const API = 'https://rank-1-prep-sync.meta-genshin.workers.dev', CLIENT = '380387391455-6tv0tltm3fe2l69dbotadghgvbkq8mpn.apps.googleusercontent.com';
  if (!CLIENT || window.claude?.use) return;                // inside Claude, js/store.js keeps the progress with the Claude account
  const GAP = 120000, FIRST = 5000, VER = Object.keys(STOPS).length + PZ.length + Object.keys(EXAM).length; // VER grows with the site, so an old open tab can tell that a newer one has saved
  const clean = () => merge(P, null), sorted = x => JSON.stringify(x, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a < b ? -1 : 1)) : v);
  let me = local.get('rl1g'), rev = null, sent = '', last = 0, okAt = 0, state = '', timer = 0, running = false, more = null, note = '', joined = false; // joined: signed in just now, on this page. me: { token, user, mail }; sent: what the service holds
  const fail = status => Object.assign(Error('sync ' + status), { status });

  async function call(method, path, { body, token, match, keep } = {}) {
    const h = {}; if (token) h.authorization = 'Bearer ' + token; if (match !== undefined) h['if-match'] = String(match);
    const r = await fetch(API + path, { method, body, headers: h, keepalive: !!keep, signal: AbortSignal.timeout(20000) });
    if (!r.ok && r.status !== 409) throw fail(r.status); return { status: r.status, ...await r.json() };
  }
  function take(r) {                                        // join what another device saved
    const d = r.data ? JSON.parse(r.data) : null; if (d && +d.v > VER) throw fail('old'); rev = r.rev; if (!d) { sent = ''; return; }
    const was = sorted(clean()); sent = sorted(merge(d, null)); P = merge(P, d);
    if (sorted(P) !== was) { local.set('rl1', P); idb.set('progress', JSON.stringify(P)); paintTime(); redraw(); }
  }
  async function sync(pull = false, keep = false) {
    if (!me) return; if (running) { more = { pull: pull || !!more?.pull, keep }; return; }
    running = true; clearTimeout(timer); timer = 0; const who = me;
    try {
      if (pull || rev === null) { const r = await call('GET', '/progress', { token: who.token }); if (me !== who) return; take(r); }
      for (let i = 0; i < 5; i++) {
        const c = clean(), now = sorted(c); if (now === sent) break; const body = JSON.stringify({ v: VER, ...c });
        const r = await call('PUT', '/progress', { body, token: who.token, match: rev, keep: keep && body.length < 60000 }); if (me !== who) return;
        if (r.status === 409) take(r); else { rev = r.rev; sent = now; }
      }
      state = 'on'; okAt = Date.now();
    } catch (e) { if (me === who) { if (e.status === 401) { me = null; local.set('rl1g', null); state = 'again'; } else state = e.status === 'old' ? 'old' : 'late'; } }
    finally { last = Date.now(); running = false; paint(); if (more) { const m = more; more = null; sync(m.pull, m.keep); } }
  }
  const soon = () => { if (me && !timer) timer = setTimeout(() => { timer = 0; sync(); }, Math.max(FIRST, last + GAP - Date.now())); };

  /* ---- joining in: every save starts the clock; leaving the page sends at once; coming back asks for news ---- */
  const save0 = save; save = () => { save0(); soon(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) sync(false, true); else if (Date.now() - last > 30000) sync(true); });
  addEventListener('online', () => sync(true));
  addEventListener('storage', e => {
    if (e.key === 'rl1g') { me = local.get('rl1g'); rev = null; state = ''; paint(); }
    if (e.key === 'rl1u' && e.oldValue && e.oldValue !== e.newValue) { clearTimeout(save.t); P = merge(local.get('rl1'), null); M = null; location.reload(); } // another account in another tab
  });
  let drawn = app.firstElementChild; const route0 = route; route = keep => { if (keep !== true) joined = false; route0(keep); if (location.hash === '#delete-data') deletePage(); drawn = app.firstElementChild; }; // drawn: tells a page from a set or a report shown in its place
  const redraw = () => { if (!busy && app.firstElementChild === drawn && (Object.hasOwn(SECP, view) || ['home', 'rbi-grade-a', 'mistakes', 'reports', 'progress'].includes(view))) route(true); };

  /* ---- signing in ---- */
  async function change(user) {                             // a different account on this browser: the two people's progress must not mix
    const old = local.get('rl1u'); if (!old || old === user) { local.set('rl1u', user); return false; }
    if (!local.set('rl1s:' + old, { p: P, m: M })) throw Error('full'); const s = local.get('rl1s:' + user);
    P = merge(s?.p, null); M = goodMock(s?.m); if (M) M.bd = M.bd || {}; await stopAuto(); local.set('rl1f', null); local.set('rl1', P); local.set('rl1m', M); local.set('rl1u', user); local.set('rl1s:' + user, null);
    await Promise.all([idb.set('progress', JSON.stringify(P)), idb.set('mock', M ? JSON.stringify(M) : undefined)]); return true;
  }
  async function signedIn({ credential }) {
    say('Signing in…');
    try {
      const r = await call('POST', '/session?profile=1', { body: credential }); let mail = '';
      try { mail = String(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(credential.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))).email || ''); } catch (e) {} // shown on this device only
      const other = await change(r.user); me = { token: r.token, user: r.user, mail }; rev = null; sent = ''; state = ''; local.set('rl1g', me);
      note = other ? 'This is a different account, so you see its own progress. The progress from before is kept, and comes back when you sign in with that account.' : ''; joined = true; if (view === 'progress' || view === 'home') route(true); await sync(true);
    } catch (e) { say('That did not work. Your progress is safe in this browser. Please try again.'); }
  }
  const forget = () => { me = null; state = ''; clearTimeout(timer); timer = 0; local.set('rl1g', null); };
  async function signOut() { await sync(); const t = me?.token; forget(); note = 'Signed out. Your progress is still in this browser.'; paint(); if (t) call('DELETE', '/session', { token: t }).catch(() => {}); }

  /* ---- #delete-data: linked from the privacy page only, three steps ---- */
  function deletePage(step = 1) {
    view = 'delete-data'; const at = me ? `Step ${step} of 3` : '';
    const body = !me ? '<p>You are not signed in, so there is nothing to delete here. Sign in first with the account that you want to delete.</p><div class="acts"><a class="btn" href="#progress">Go to sign in</a></div>'
      : step === 1 ? `<div class="warn"><h2>All your data will be deleted</h2><ul><li>your name and email address on this site</li><li>the progress that is synced to your devices</li><li>all RBI progress in this browser: cleared stops, scores, reports, mistakes, daily goal and time</li></ul><p><b>This cannot be undone.</b></p></div><p class="say">All your devices are signed out. Another device can still have its own copy in its browser, and signing in there again brings that copy back. GATE CSE progress and progress files that you saved are not touched.</p>`
      : step === 2 ? '<div class="warn"><h2>Are you sure?</h2><p>You will start again from zero. Nobody can bring your progress back.</p><label class="dck"><input type="checkbox" id="dk"> <span>I understand that all my data will be deleted for good.</span></label></div>'
      : '<div class="warn"><h2>Last step</h2><p><label for="dt">Type <b>DELETE</b> to delete all your data now.</label></p><input id="dt" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false"></div>';
    app.innerHTML = `${bar('')}${plainTop('Delete all my data', at)}<div class="w body">${body}<p id="gsn" class="say" role="status"></p>${me ? `<div class="acts"><a class="btn" href="#progress">Keep my data</a><button class="btn del" id="dn" ${step > 1 ? 'disabled' : ''}>${step === 3 ? 'Delete all my data' : 'Continue'}</button></div>` : ''}</div>`;
    if (!me) return; const n = $('#dn'), k = $('#dk'), t = $('#dt'), sure = () => t.value.trim().toUpperCase() === 'DELETE'; if (k) k.onchange = () => { n.disabled = !k.checked; }; if (t) { t.oninput = () => { n.disabled = !sure(); }; t.focus(); }
    n.onclick = async () => {
      if (step < 3) { deletePage(step + 1); scrollTo(0, 0); return; } if (!sure()) return; n.disabled = t.disabled = true; say('Deleting…');
      try { await call('DELETE', '/account', { token: me.token }); } catch (e) { say(e.status === 401 ? 'You were signed out. Sign in again, then delete.' : 'Nothing was deleted, because the service could not be reached. Try again when you are online.'); n.disabled = t.disabled = false; return; }
      forget(); note = ''; clearTimeout(save.t); clearTimeout(saveM.t); P = blank(); M = null; await stopAuto(); for (const x of ['rl1', 'rl1m', 'rl1f', 'rl1u']) local.set(x, null); // rl1u last: other tabs then reload
      await Promise.all([idb.set('progress', undefined), idb.set('mock', undefined)]); app.innerHTML = `${bar('')}${plainTop('Your data is deleted')}<div class="w body"><p>You are signed out on all your devices.</p><div class="acts"><a class="btn" href="#">Go to the home page</a></div></div>`;
    };
  }

  /* ---- the box on the Progress page ---- */
  let gsi = null; const google = () => gsi = gsi || new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = () => { window.google.accounts.id.initialize({ client_id: CLIENT, callback: signedIn }); ok(); }; s.onerror = () => { s.remove(); gsi = null; no(Error('google')); }; document.head.append(s); });
  const say = t => { const e = $('#gsn'); if (e) e.textContent = t; };
  const ago = () => { const m = Math.floor((Date.now() - okAt) / 60000); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : `at ${new Date(okAt).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}`; };
  const status = () => state === 'old' ? 'The site has been updated. Reload this page to go on syncing.' : state === 'late' ? 'Sync is waiting for a connection. Your progress is saved in this browser, and it is sent later.' : okAt ? `Last synced ${ago()}.` : 'Syncing…';
  const button = () => google().then(() => { const b = $('#gsb'); if (b) window.google.accounts.id.renderButton(b, { theme: 'outline', size: 'large', text: 'signin_with' }); }, () => say('The Google button could not load. Check the connection and open this page again.'));
  function strip() {                                        // the box on the home page: for people who are not signed in, and to confirm it when they do
    const hero = $('.hero'), old = $('#gh'), show = hero && (!me || joined); if (!show) { old?.remove(); return; } const mode = me ? 'in' : 'out';
    if (old?.dataset.mode !== mode) {
      old?.remove(); const d = document.createElement('div'); d.className = 'w'; d.id = 'gh'; d.dataset.mode = mode; hero.after(d);
      d.innerHTML = `<div class="gin"><div><b>${me ? 'You are signed in' : 'Sign in to save your progress'}</b><span>${me ? 'Use the same Google account on your other devices.' : 'Your progress is then on your phone and your laptop. You can also start without it.'}</span><span id="gsn" role="status"></span></div>${me ? '' : '<div id="gsb"></div>'}</div>`; if (!me) button();
    }
    say([note, me ? status() : state === 'again' ? 'You were signed out. Sign in again to go on syncing.' : ''].filter(Boolean).join(' '));
  }
  function paint() {
    strip(); const box = $('#gs'); if (!box) return; const mode = me ? 'in' : 'out';
    if (box.dataset.mode !== mode) {
      box.dataset.mode = mode;
      box.innerHTML = me ? '<b>On all your devices</b><span class="done">On. Sign in with the same Google account on your other devices.</span><span id="gsm"></span><span id="gsn" role="status"></span><div class="acts"><button class="btn alt" id="gso">Sign out</button></div>'
        : '<b>On all your devices</b><span>Sign in with Google, and your progress is there on every device where you sign in. It is optional.</span><span><a href="privacy.html">Privacy</a></span><span id="gsn" role="status"></span><div class="acts" id="gsb" style="min-height:44px"></div>';
      if (me) {
        $('#gsm').textContent = me.mail ? 'Signed in as ' + me.mail : ''; $('#gso').onclick = e => { e.target.disabled = true; note = ''; signOut(); };
      } else button();
    }
    say([note, me ? status() : state === 'again' ? 'You were signed out. Sign in again to go on syncing.' : ''].filter(Boolean).join(' '));
  }
  const page0 = progressPage; progressPage = n => { page0(n); const k = $('.kp'); if (!k) return; const d = document.createElement('div'); d.className = 'lv'; d.id = 'gs'; k.prepend(d); paint(); };
  const home0 = home; home = () => { home0(); strip(); };
  setInterval(() => { if (me && !document.hidden && okAt) paint(); }, 30000);
  if (view === 'progress' || location.hash === '#delete-data') route(true); else strip(); sync(true);
})();
