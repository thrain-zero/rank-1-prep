/* Time on the site: a daily goal the person can change at any time, and the time really spent, day by day.
   P.goals: [[minutes a day, when it was set]], 0 minutes = no goal. Old entries stay, so a past day keeps the goal it had.
   P.days: { '2026-12-25': { device: seconds } }. Each device counts for itself, so joining two copies never counts a minute twice. */
const pad2 = n => String(n).padStart(2, '0'), dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`, dayBack = i => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate() - i, 12); };
const GOALS = [30, 60, 120, 180, 240, 360], GOALMIN = 5, GOALMAX = 960, IDLE = 300, IDLESET = 600; // the count stops after this many seconds without a touch, a key or a scroll
const device = (() => { let id = local.get('rl1d'); if (!/^[a-z0-9]{8}$/.test(id)) { id = (rnd().toString(36) + rnd().toString(36) + '00000000').slice(0, 8); local.set('rl1d', id); } return id; })();
const spent = (k = dayKey()) => Object.hasOwn(P.days, k) ? Math.min(86400, Object.values(P.days[k]).reduce((a, x) => a + x, 0)) : 0;
const goalOn = (d = new Date()) => { const end = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime(); return (P.goals.filter(g => g[1] < end).at(-1) || [0])[0]; }, goalNow = () => (P.goals.at(-1) || [0])[0];
const hm = s => { const m = Math.floor(s / 60), h = Math.floor(m / 60); return !h ? `${m} min` : m % 60 ? `${h} h ${m % 60} min` : `${h} h`; };
const big = s => hm(s >= 36000 ? Math.floor(s / 3600) * 3600 : s).replace(/ (h|min)/g, '<span> $1</span>'); // from 10 hours on, whole hours
function setGoal(min) { if (min !== goalNow()) { P.goals.push([min, Math.max(Date.now(), (P.goals.at(-1) || [0, 0])[1] + 1)]); P = merge(P, null); save(); } paintTime(); }
const met = d => { const g = goalOn(d); return g > 0 && spent(dayKey(d)) >= g * 60; };
function streak() { let i = met(dayBack(0)) ? 0 : 1, n = 0; while (met(dayBack(i))) { i++; n++; } return n; }

/* ---- counting ---- */
const clockT = { at: null, touch: performance.now(), ms: 0, kept: 0, all: 0, min: -1 };
function tick() {
  const t = performance.now(), d = clockT.at === null ? 0 : Math.min(5000, t - clockT.at); clockT.at = document.hidden ? null : t; // a jump of more than 5 seconds means that the computer slept
  if (t - clockT.touch < (busy ? IDLESET : IDLE) * 1000) clockT.ms += d;
  const s = Math.floor(clockT.ms / 1000); if (s) { clockT.ms -= s * 1000; const k = dayKey(), o = P.days[k] = P.days[k] || {}; o[device] = Math.min(86400, (o[device] || 0) + s); clockT.kept += s; clockT.all += s; }
  if (clockT.all >= 120) keepTime(true); else if (clockT.kept >= 10) keepTime();
  const m = Math.floor(spent() / 60); if (m !== clockT.min) paintTime();
}
function keepTime(all) { if (!clockT.all) return; clockT.kept = 0; if (all) { clockT.all = 0; save(); } else local.set('rl1', P); }
setInterval(tick, 1000);
for (const e of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchmove', 'scroll']) addEventListener(e, () => { clockT.touch = performance.now(); }, { passive: true, capture: true });
document.addEventListener('visibilitychange', () => { if (document.hidden) { const t = performance.now(); if (clockT.at !== null && t - clockT.at < 5000 && t - clockT.touch < (busy ? IDLESET : IDLE) * 1000) clockT.ms += t - clockT.at; clockT.at = null; tick(); keepTime(true); } else { P = merge(P, local.get('rl1')); clockT.touch = performance.now(); clockT.at = null; tick(); } });
addEventListener('pagehide', () => { if (clockT.kept) keepTime(true); });

/* ---- showing it ---- */
const share = (s, g) => g ? Math.min(100, s / (g * 60) * 100) : 0;
const timeChip = () => { const s = spent(), g = goalNow(), ok = g && s >= g * 60; return `${g ? `<i class="${ok ? 'ok' : ''}"><u style="width:${share(s, g)}%"></u></i>` : ''}<span>${hm(s)} ${g ? 'of ' + hm(g * 60) : 'today'}${ok ? ' ✓' : ''}</span>`; };
const timeLink = on => `<a class="td" id="td" href="#time" title="Your time today" ${on ? 'aria-current="page"' : ''}>${timeChip()}</a>`;
const todayBox = () => { const s = spent(), g = goalNow(), left = Math.ceil(g - s / 60); return `<p class="tdn"><b>${hm(s)}</b> <span>${g ? `of ${hm(g * 60)} today` : 'today'}</span></p>${g ? `<div class="bar ${left <= 0 ? 'ok' : ''}"><i style="width:${share(s, g)}%"></i></div><p class="say">${left <= 0 ? 'Goal reached.' : `${hm(left * 60)} to go.`}</p>` : ''}`; };
const goalChips = () => `<div class="chips" id="gl" role="group" aria-labelledby="gll">${[...GOALS, 0].map(m => m || goalNow() ? `<button class="chip" data-g="${m}" aria-pressed="${m === goalNow()}">${m ? hm(m * 60) : 'No goal'}</button>` : '').join('')}</div>`;
const dayRow = i => { const d = dayBack(i), s = spent(dayKey(d)), g = goalOn(d), mx = dayRow.mx || 3600, ok = met(d), nm = i === 0 ? 'Today' : i === 1 ? 'Yesterday' : d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }); return `<div class="ro" ${i ? '' : 'id="d0"'}><span class="no">${nm}</span><span class="rs ok">${ok ? '<span aria-label="goal reached">✓</span>' : ''}</span><span class="tk"><i style="width:${Math.min(100, s / mx * 100)}%;${s ? '' : 'min-width:0'}"></i>${g ? `<u style="left:${Math.min(100, g * 6000 / mx)}%"></u>` : ''}</span><span class="tv">${s ? hm(s) : '–'}</span></div>`; };
function paintTime() {
  clockT.min = Math.floor(spent() / 60); const put = (id, h) => { const e = $(id); if (e) e.innerHTML = h; }; put('#td', timeChip()); put('#tdb', todayBox()); const r = $('#d0'); if (r) r.outerHTML = dayRow(0);
}
/* on the home page: today against the goal, or the question that sets it */
const homeTime = () => `<div class="w tday"><div id="tdb">${todayBox()}</div>${goalNow() ? '<p><a href="#time">Change the goal</a></p>' : `<div><p class="lab" id="gll">How much time will you give each day?</p>${goalChips()}<p><a href="#time">Another time</a></p></div>`}</div>`;
function timePage(note = '') {
  const first = Object.keys(P.days).sort()[0], back = n => [...Array(n).keys()], old = first ? Math.round((dayBack(0) - new Date(first + 'T12:00')) / 864e5) : 0, week = back(7).reduce((a, i) => a + spent(dayKey(dayBack(i))), 0), all = Object.keys(P.days).reduce((a, k) => a + spent(k), 0), shown = Math.min(120, Math.max(old + 1, 7));
  dayRow.mx = Math.max(3600, ...back(shown).map(i => Math.max(spent(dayKey(dayBack(i))), goalOn(dayBack(i)) * 60)));
  app.innerHTML = `${bar('time')}${plainTop('Your time')}<div class="w body"><div class="tday"><div id="tdb">${todayBox()}</div></div>
  <h2 id="gll">Daily goal</h2><p class="say">Change it whenever you like. Past days keep the goal they had.</p>${goalChips()}<form class="own" id="own" novalidate><label for="gm">Your own, in minutes</label><input id="gm" type="number" inputmode="numeric" min="${GOALMIN}" max="${GOALMAX}" step="5" value="${goalNow() || ''}"><button class="btn">Set</button></form><p class="say" id="gn" role="status">${note}</p>
  <h2>Day by day</h2><div class="sum tsum"><div><b>${big(week)}</b><span>last 7 days</span></div><div><b>${big(all)}</b><span>in all</span></div><div><b>${streak()}</b><span>${streak() === 1 ? 'day' : 'days'} in a row at the goal</span></div></div>
  <div class="tq dys">${back(Math.min(14, shown)).map(dayRow).join('')}</div>${shown > 14 ? `<details><summary>Earlier days</summary><div class="tq dys">${back(shown - 14).map(i => dayRow(i + 14)).join('')}</div></details>` : ''}
  <p class="say">${P.goals.some(g => g[0]) ? 'The small mark is the goal. ' : ''}Time counts on every page while the site is in front of you. It stops when you switch to another tab, or after 5 minutes without a touch, a key or a scroll (10 minutes in a set). It is saved with your progress.</p></div>`;
  const done = m => { setGoal(m); timePage(m ? `Goal set to ${hm(m * 60)} a day.` : 'No goal. Your time is still counted.'); };
  $('#gl').onclick = e => { const b = e.target.closest('[data-g]'); if (b) { const m = +b.dataset.g; done(m); $(`#gl [data-g="${m}"]`)?.focus(); } };
  $('#own').onsubmit = e => { e.preventDefault(); const m = Math.round(+$('#gm').value); if (!(m >= GOALMIN && m <= GOALMAX)) { $('#gn').textContent = `Type a number from ${GOALMIN} to ${GOALMAX}.`; return; } done(m); };
}
const onHomeTime = () => { const g = $('#gl'); if (g) g.onclick = e => { const b = e.target.closest('[data-g]'); if (b) { setGoal(+b.dataset.g); home(); } }; };
