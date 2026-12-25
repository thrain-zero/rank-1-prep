/* The puzzle board, the map, and small pieces shared by several pages. */
function board(box, p, o = {}) {
  let S = o.S || {}, sel = null, lights = !!o.help, step = -1; const n = p.n, G = p.L === 'group', hasF = p.L === 'rowf' || p.L === 'ringm', ini = i => p.L === 'box' ? p.names[i].slice(4) : p.names[i][0], ab = (i, D = p.at) => D.v[i].slice(0, 4), VAC = p.L === 'vac', nmOf = e => e[0] === 'p' ? p.names[+e.slice(1)] : e[0] === 'v' ? 'a vacant seat' : B.det(p, e).v[+e.slice(1)], find = (c, k) => { for (let i = 0; i < p.names.length; i++) if (S[c + i] === k) return i; return -1; };
  const seat = (k, lab = '') => { const i = find('p', k), a = p.at ? find('a', k) : -1, b = p.bt ? find('b', k) : -1, x = VAC && find('v', k) >= 0, on = i >= 0 || a >= 0 || b >= 0; return `<button class="seat ${on ? 'on' : x ? 'vc' : ''}" data-s="${k}" aria-label="${['ring', 'ringm', 'sq', 'tri'].includes(p.L) ? 'Seat ' + (k + 1) : p.seat[k] || 'Seat ' + (k + 1)}: ${i >= 0 ? p.names[i] : x ? 'marked vacant' : 'empty'}${a >= 0 ? ', ' + p.at.v[a] : ''}${b >= 0 ? ', ' + p.bt.v[b] : ''}">${i >= 0 ? `<b>${ini(i)}</b>` : x ? '<b>×</b>' : on ? '' : `<small>${lab || '·'}</small>`}${a >= 0 ? `<small>${ab(a)}</small>` : ''}${b >= 0 ? `<small class="b">${ab(b, p.bt)}</small>` : ''}</button>`; };
  const face = k => { const i = find('p', k), f = i < 0 ? undefined : S['f' + i]; return `<button class="fc" data-f="${k}" ${i < 0 ? 'disabled' : ''} aria-label="Facing ${f === undefined ? 'not set' : p.L === 'rowf' ? (f > 0 ? 'north' : 'south') : (f > 0 ? 'centre' : 'outside')}. Tap to change">${i < 0 ? '' : f === undefined ? '?' : p.L === 'rowf' ? (f > 0 ? '↑' : '↓') : (f > 0 ? 'in' : 'out')}</button>`; };
  const seats = () => {
    const R = [...Array(n).keys()], L = p.L;
    if (L === 'row' || L === 'rowf' || VAC) return `<div class="brow">${R.map(k => `<div>${seat(k, k + 1)}${hasF ? face(k) : ''}</div>`).join('')}</div><div class="cmp"><span>← left (west)</span><span>${hasF ? 'tap ? for facing' : 'all face north ↑'}</span><span>right →</span></div>`;
    if (L === 'para') { const h = n / 2; return `<div class="cmp"><span>Row 1, facing south ↓</span></div><div class="brow">${R.slice(0, h).map(k => seat(k)).join('')}</div><div style="height:12px"></div><div class="brow">${R.slice(h).map(k => seat(k)).join('')}</div><div class="cmp"><span>Row 2, facing north ↑</span></div>`; }
    if (L === 'ring' || L === 'ringm') return `<div class="ringb"><div class="tab">${hasF ? 'tap ? for<br>facing' : 'all face<br>the centre'}</div>${R.map(k => { const t = Math.PI / 2 + k * 2 * Math.PI / n; return `<div style="left:${50 + 39 * Math.cos(t)}%;top:${(hasF ? 47 : 50) + 39 * Math.sin(t)}%">${seat(k)}${hasF ? face(k) : ''}</div>`; }).join('')}</div>`;
    if (L === 'sq') { const xy = [[12, 88], [12, 50], [12, 12], [50, 12], [88, 12], [88, 50], [88, 88], [50, 88]]; return `<div class="ringb sq"><div class="tab">corners in,<br>sides out</div>${R.map(k => `<div style="left:${xy[k][0]}%;top:${xy[k][1]}%">${seat(k)}</div>`).join('')}</div>`; }
    if (L === 'tri') { const xy = [[10, 90], [23, 63], [37, 36], [50, 9], [63, 36], [77, 63], [90, 90], [64, 90], [36, 90]]; return `<div class="ringb tri"><div class="tab">corners in,<br>sides out</div>${R.map(k => `<div style="left:${xy[k][0]}%;top:${xy[k][1]}%">${seat(k)}</div>`).join('')}</div>`; }
    if (L === 'flat3') return `<div class="vst two three"><div><span></span><span>Flat A</span><span>Flat B</span><span>Flat C</span></div>${[2, 1, 0].map(f => `<div><span>Floor ${f + 1}</span>${seat(3 * f)}${seat(3 * f + 1)}${seat(3 * f + 2)}</div>`).join('')}</div>`;
    if (L === 'flat') return `<div class="vst two"><div><span></span><span>Flat A</span><span>Flat B</span></div>${[3, 2, 1, 0].map(f => `<div><span>Floor ${f + 1}</span>${seat(2 * f)}${seat(2 * f + 1)}</div>`).join('')}</div>`;
    if (G) return `<div class="grb">${p.seat.map((g, k) => `<div data-g="${k}"><button class="chip" data-g="${k}">${g}: place here</button><div class="in">${p.names.map((m, i) => S['p' + i] === k ? `<button class="chip" data-m="${i}">${m}${p.at && find('a', i) >= 0 ? ' · ' + p.at.v[find('a', i)] : ''}${p.bt && find('b', i) >= 0 ? ' · ' + p.bt.v[find('b', i)] : ''}</button>` : '').join('')}</div></div>`).join('')}</div>`;
    if (L === 'unc') return `<div class="ctl" style="margin-bottom:10px"><label>Row length <output>${S.t || 'not set'}</output><input type="range" id="unt" min="6" max="35" value="${S.t || 20}"></label></div><div class="unc">${[...Array(S.t || 30).keys()].map(k => seat(k, k + 1)).join('')}</div>`;
    return `<div class="vst">${(['floor', 'box'].includes(L) ? R.slice().reverse() : R).map(k => `<div><span>${B.cap(p.seat[k])}${p.val ? ` · ${2026 - p.val[k]}` : ''}</span>${seat(k)}</div>`).join('')}</div>${p.val ? '<p class="say">Second number: age in 2026.</p>' : ''}`;
  };
  const draw = () => {
    const v = p.c.map(c => B.ev(p, c, S)), full = p.names.every((_, i) => S['p' + i] !== undefined) && (!p.at || p.at.v.every((_, i) => S['a' + i] !== undefined)) && (!p.bt || p.bt.v.every((_, i) => S['b' + i] !== undefined)) && (!hasF || p.names.every((_, i) => S['f' + i] !== undefined)), won = full &&  v.every(x => x === true), cur = step >= 0 && p.st[step] ? p.st[step][0] : -2;
    const chip = (c, i, t) => `<button class="${c} ${S[c + i] !== undefined ? 'put' : ''}" data-e="${c + i}" aria-pressed="${sel === c + i}">${t}</button>`;
    box.innerHTML = `<div class="pz"><div class="pzt"><p>${p.intro}</p><ol class="clues">${p.ct.map((c, i) => `<li class="${i === cur ? 'cur' : !lights ? '' : v[i] === true ? 't' : v[i] === false ? 'f' : ''}"><i>${!lights ? '•' : v[i] === true ? '✓' : v[i] === false ? '✗' : '•'}</i><span>${c}</span></li>`).join('')}</ol></div><div class="pzl"><div class="bd">${seats()}</div><div class="tray">${p.names.map((m, i) => chip('p', i, m)).join('')}${VAC ? [...Array(n - p.names.length).keys()].map(i => chip('v', i, 'Vacant ×')).join('') : ''}</div>${p.at ? `<div class="tray">${p.at.v.map((m, i) => chip('a', i, m)).join('')}</div>` : ''}${p.bt ? `<div class="tray">${p.bt.v.map((m, i) => chip('b', i, m)).join('')}</div>` : ''}<p class="say" id="bmsg" style="margin-top:10px;min-height:3em">${msg(won)}</p><div class="acts" style="margin-top:4px">${o.help ? `<button class="btn" id="bn" ${step >= p.st.length - 1 ? 'disabled' : ''}>Next clue</button>` : o.mock ? '' : `<button class="btn alt" id="bl" aria-pressed="${lights}">${lights ? 'Hide' : 'Check'} clues</button>`}<button class="btn alt" id="bz">Clear board</button></div></div></div>`;
    const u = $('#unt', box); if (u) u.onchange = () => { S.t = +u.value; for (const k in S) if (k[0] === 'p' && S[k] >= S.t) delete S[k]; draw(); };
    const bn = $('#bn', box); if (bn) bn.onclick = () => { step++; S = { ...p.st[step][2] }; sel = null; draw(); $('#bn', box).focus({ preventScroll: true }); };
    const bl = $('#bl', box); if (bl) bl.onclick = () => { lights = !lights; draw(); }; $('#bz', box).onclick = () => { S = {}; step = -1; sel = null; draw(); }; o.on && o.on(S);
  };
  const msg = won => { if (step >= 0) { const [c, k] = p.st[step]; return c < 0 ? 'Whoever is left fills the last places. Done.' : k === 1 ? 'One case left. Everything it fixes is on the board.' : `${k > 60 ? 'Many' : k} cases still open. Only places that are certain are shown.`; } if (won) return '<b>Solved. Every clue holds.</b>'; if (sel) return `Now tap a ${G ? (sel[0] === 'p' ? 'department' : 'person in a department') : 'place'} for <b>${nmOf(sel)}</b>.`; return o.help ? 'Next clue picks the one that leaves the fewest cases.' : 'Tap a name, then a place. Tap a filled place to pick it up.'; };
  const put = (e, k) => { if (!G || e[0] !== 'p') for (const z in S) if (S[z] === k && (z[0] === e[0] || (VAC && (e[0] === 'v' ? z[0] !== 'f' : z[0] === 'v')))) delete S[z]; S[e] = k; sel = null; step = -1; };
  box.onclick = e => {
    const x = e.target.closest('[data-e],[data-s],[data-f],[data-m],[data-g]'); if (!x) return; const d = x.dataset;
    if (d.e) { if (sel === d.e) { sel = null; delete S[d.e]; } else sel = d.e; }
    else if (d.f !== undefined) { const i = find('p', +d.f), f = S['f' + i]; if (i < 0) return; if (f === undefined) S['f' + i] = 1; else if (f > 0) S['f' + i] = -1; else delete S['f' + i]; step = -1; }
    else if (d.m !== undefined) { if (sel && sel[0] !== 'p') put(sel, +d.m); else { sel = 'p' + d.m; delete S[sel]; } }
    else if (d.g !== undefined) { if (sel && sel[0] === 'p') put(sel, +d.g); else return; }
    else { const k = +d.s; if (sel) put(sel, k); else { const i = find('p', k), a = p.at ? find('a', k) : -1, b = p.bt ? find('b', k) : -1, x = VAC ? find('v', k) : -1, g = i >= 0 ? 'p' + i : a >= 0 ? 'a' + a : b >= 0 ? 'b' + b : x >= 0 ? 'v' + x : null; if (!g) return; delete S[g]; sel = g; step = -1; } }
    draw();
  };
  draw();
}

/* the finished arrangement in words */
function finalText(p) {
  const S = p.S, G = p.L === 'group', k = p.names.length, at = (e, v) => { for (let i = 0; i < k; i++) if (S[e + i] === v) return i; return -1; }, dt = i => { const v = G ? i : S['p' + i], d = [['a', p.at], ['b', p.bt]].filter(x => x[1]).map(([e, D]) => D.v[at(e, v)]); return d.length ? ` (${d.join(', ')})` : ''; };
  if (G) return '<ul>' + p.seat.map((g, j) => `<li>${g}: ${p.names.map((n, i) => S['p' + i] === j ? n + dt(i) : '').filter(Boolean).join(', ')}</li>`).join('') + '</ul>';
  if (p.L === 'unc') return `<p>${S.t} seats. From the left: ${p.names.map((n, i) => [S['p' + i] + 1, n + dt(i)]).sort((a, b) => a[0] - b[0]).map(x => x[1] + ' ' + x[0]).join(', ')}.</p>`;
  const f = i => 'f' + i in S ? (p.L === 'rowf' ? (S['f' + i] > 0 ? ' ↑' : ' ↓') : (S['f' + i] > 0 ? ' in' : ' out')) : '', all = Array.from({ length: p.n }, (_, j) => { const i = at('p', j); return [j, i < 0 ? 'vacant' : p.names[i] + f(i) + dt(i)]; });
  if (p.L === 'para') return `<p>Row 1: ${all.slice(0, p.n / 2).map(x => x[1]).join(', ')}<br>Row 2: ${all.slice(p.n / 2).map(x => x[1]).join(', ')}</p>`;
  if (B.RING[p.L]) return `<p>Clockwise${p.L === 'tri' || p.L === 'sq' ? ' from a corner' : ''}: ${all.map(x => x[1]).join(', ')}.</p>`; if (p.L[0] === 'r' || p.L === 'vac') return `<p>Left to right: ${all.map(x => x[1]).join(', ')}.</p>`;
  return '<ul>' + (['floor', 'box', 'flat', 'flat3'].includes(p.L) ? all.reverse() : all).map(([j, v]) => `<li>${B.cap(p.seat[j])}: ${v}</li>`).join('') + '</ul>';
}

/* rough sheet beside a question: plain typing plus the signs a keyboard lacks */
const SIGNS = { reasoning: ['&gt;', '≥', '=', '≤', '&lt;'], quant: ['+', '−', '×', '÷', '=', '%'] };
const paperHTML = t => `<section class="paper" aria-labelledby="pnh"><h3 id="pnh">Pen and paper</h3><textarea id="pn" aria-labelledby="pnh" spellcheck="false" autocomplete="off" autocapitalize="off"></textarea><div class="chips">${SIGNS[secOf(t)].map(c => `<button class="chip" data-c aria-label="Type ${c}">${c}</button>`).join('')}<button class="chip" id="pnc">Clear</button></div></section>`;
function paper(text, on) {
  const p = $('#pn'), k = $('.paper .chips'); if (!p) return; p.value = text || ''; const tell = () => on && on(p.value); p.oninput = tell;
  k.onmousedown = e => e.preventDefault(); k.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'pnc') p.value = ''; else p.setRangeText(b.textContent, p.selectionStart, p.selectionEnd, 'end'); p.focus({ preventScroll: true }); tell(); };
}

/* ---- the metro map ---- */
function mapSVG(W, sec) {
  const wide = W > 640, rh = wide ? 96 : 112, x0 = wide ? 28 : 34, x1 = W - x0; let s = '', d = '';
  const LN = linesOf(sec); LN.forEach((L, r) => {
    const y = 58 + r * rh, n = L.stops.length, rev = r % 2, xs = L.stops.map((_, i) => { const f = n === 1 ? .5 : i / (n - 1); return x0 + (rev ? 1 - f : f) * (x1 - x0); }), col = `var(--${L.c})`;
    const yn = y + rh, side = rev ? x0 : x1, k = rev ? -1 : 1;
    d += `<line x1="${xs[0]}" y1="${y}" x2="${xs[n - 1]}" y2="${y}" stroke="${col}" stroke-width="11"/>`;
    const nx = r < LN.length - 1 ? `var(--${LN[r + 1].c})` : 'var(--ink)';
    d = `<path d="M${side} ${y}h${k * 8}q14 0 14 14v${rh - 28}q0 14 -14 14h-8" transform="${rev ? `translate(${2 * side} 0) scale(-1 1)` : ''}" fill="none" stroke="${nx}" stroke-width="11"/>`.replace(/h-8" transform="translate/, 'h-8" transform="translate').replace(`h${k * 8}`, 'h8') + d;
    s += `<text class="ln2" x="${rev ? x1 : x0}" y="${y - 28}" text-anchor="${rev ? 'end' : 'start'}" dx="${rev ? 14 : -14}">${L.name}</text>`;
    L.stops.forEach((t, i) => { const left = xs[i] === x0, a = (wide && (i === 0 || i === n - 1)) || i === n - 1 ? (left ? 'start' : 'end') : 'middle', lx = xs[i] + (a === 'start' ? -12 : a === 'end' ? 12 : 0), c = cleared(t), g = gold(t), low = !wide && n > 4 && i % 2 ? 18 : 0, hw = Math.min(wide ? 50 : 36, (x1 - x0) / (n - 1) / 2); s += `<a href="#${t}" aria-label="${STOPS[t].full}${g ? ', topper level cleared' : c ? ', cleared' : ''}"><rect class="hit" x="${xs[i] - hw}" y="${y - 21}" width="${2 * hw}" height="${58 + low}" rx="8" fill="transparent"/><circle cx="${xs[i]}" cy="${y}" r="13" fill="${c ? col : 'var(--bg)'}" stroke="var(--ink)" stroke-width="4"/>${g ? `<circle cx="${xs[i]}" cy="${y}" r="5" fill="var(--bg)"/>` : ''}<text x="${lx}" y="${y + 33 + low}" text-anchor="${a}" ${wide ? '' : 'style="font-size:13px"'}>${STOPS[t].n}</text></a>`; });
  });
  const y = 58 + LN.length * rh, mx = wide ? x0 + 150 : W / 2;
  s += `<line x1="${x0 - 2}" y1="${y}" x2="${mx}" y2="${y}" stroke="var(--ink)" stroke-width="11"/><a href="#mock" aria-label="Full mock tests"><rect class="hit" x="${mx - 105}" y="${y - 27}" width="210" height="54" rx="27" fill="var(--ink)"/><text x="${mx}" y="${y + 6}" text-anchor="middle" style="fill:var(--bg);font-weight:900;font-size:18px">Full mock test</text></a>`;
  return `<svg class="map" id="map" viewBox="0 0 ${W} ${y + 40}" height="${y + 40}" role="group" aria-label="Map of the topics">${d}${s}</svg>`;
}
