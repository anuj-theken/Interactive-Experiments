/* The ending: every reader's cup on the counter, in their own vessel, filled with their own chai.
   The cups live in the counter layer, so they move with the kitchen. Hover or tap a cup for that reader's answers. */
(function () {
  const X = window.CHAIDATA;
  const $ = (s) => document.querySelector(s);
  const INK = '#2B1A10';
  const CERAMIC = ['#F4EAD6', '#B3361F', '#2F6B66', '#E8B23A', '#3E5C8E', '#E7967E', '#FBF5E9', '#6E7B3A'];

  const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  /* viewBox 0 0 60 70, standing on y = 70 */
  function cupSVG(kind, colour, id) {
    const glaze = CERAMIC[hash(id) % CERAMIC.length];
    let s = '';
    if (kind === 'glass') {
      s = `<path d="M13 12 L47 12 L42.5 69 L17.5 69 Z" fill="#FFFFFF" fill-opacity=".35"/>
        <path d="M14.2 26 L45.8 26 L42.6 66 L17.4 66 Z" fill="${colour}"/>
        <ellipse cx="30" cy="26" rx="15.8" ry="2.6" fill="${colour}" stroke="#FFFFFF" stroke-opacity=".45" stroke-width="1"/>
        <path d="M21 14 L23 67 M30 13 L30 67 M39 14 L37 67" stroke="#FFFFFF" stroke-opacity=".45" stroke-width="1.4"/>
        <path d="M13 12 L47 12 L42.5 69 L17.5 69 Z" fill="none" stroke="${INK}" stroke-opacity=".55" stroke-width="1.4"/>
        <ellipse cx="30" cy="12" rx="17" ry="3" fill="none" stroke="${INK}" stroke-opacity=".55" stroke-width="1.4"/>`;
    } else if (kind === 'tumbler') {
      s = `<path d="M15 18 L45 18 L42.5 69 L17.5 69 Z" fill="#C9CCCB"/>
        <path d="M21 18 L23 69 L27 69 L25.5 18 Z" fill="#F1F3F1" opacity=".9"/>
        <path d="M15 18 L45 18 L42.5 69 L17.5 69 Z" fill="none" stroke="#7D8382" stroke-width="1.4"/>
        <ellipse cx="30" cy="18" rx="15" ry="5.5" fill="${colour}" stroke="#7D8382" stroke-width="1.6"/>`;
    } else if (kind === 'cup') {
      s = `<ellipse cx="30" cy="66.5" rx="25" ry="3.5" fill="${glaze}" stroke="${INK}" stroke-opacity=".5" stroke-width="1.2"/>
        <path d="M46 40 q10 0 9 9 q-1 7 -10 6" fill="none" stroke="${glaze}" stroke-width="4"/>
        <path d="M46 40 q10 0 9 9 q-1 7 -10 6" fill="none" stroke="${INK}" stroke-opacity=".5" stroke-width="1.2"/>
        <path d="M11 36 H49 Q49 63 30 64 Q11 63 11 36 Z" fill="${glaze}" stroke="${INK}" stroke-opacity=".5" stroke-width="1.2"/>
        <ellipse cx="30" cy="36" rx="19" ry="6.5" fill="${colour}" stroke="${INK}" stroke-opacity=".5" stroke-width="1.2"/>`;
    } else {
      s = `<path d="M45 30 q12 0 11 12 q-1 10 -12 9" fill="none" stroke="${glaze}" stroke-width="5"/>
        <path d="M45 30 q12 0 11 12 q-1 10 -12 9" fill="none" stroke="${INK}" stroke-opacity=".5" stroke-width="1.2"/>
        <path d="M13 22 H47 V64 Q47 69 42 69 H18 Q13 69 13 64 Z" fill="${glaze}" stroke="${INK}" stroke-opacity=".5" stroke-width="1.2"/>
        <ellipse cx="30" cy="22" rx="17" ry="6.5" fill="${colour}" stroke="${INK}" stroke-opacity=".5" stroke-width="1.2"/>`;
    }
    return `<svg viewBox="0 0 60 70" aria-hidden="true">${s}</svg>`;
  }

  /* ---------- popover ---------- */
  const pop = $('#pop');
  let pinned = null;
  function describe(d, s, isMe) {
    const sp = X.spicesOf(d).map(X.spiceName);
    const teas = d.teas.map((t) => (t === 'unsure' ? 'whatever’s at home' : X.teaName(t))).join(', ');
    const q = (d.quote || '').trim();
    const where = [d.age, d.town || d.city].filter(Boolean).join(' · ');
    return `
      <p class="pop-name">${isMe ? 'Your chai' : `“${(d.name || 'Chai').trim()}”`}</p>
      ${!isMe && where ? `<p class="pop-where">${where}</p>` : ''}
      <dl>
        <dt>Base</dt><dd>${d.milk != null ? X.MILK_PHRASE[d.milk] : '—'}</dd>
        <dt>Tea</dt><dd>${teas || '—'}</dd>
        <dt>Spices</dt><dd>${sp.length ? sp.join(', ') : 'none'}</dd>
        <dt>Sweet</dt><dd>${d.sweet ? X.sweetOf(d.sweet).nm : '—'}</dd>
        <dt>Boil</dt><dd>${d.boils != null ? X.BOILS[d.boils] : '—'}</dd>
      </dl>
      ${!isMe && q ? `<p class="pop-quote">“${q.length > 180 ? q.slice(0, 177) + '…' : q}”</p>` : ''}
      ${!isMe ? `<div class="pop-like"><i style="width:${Math.round(s * 100)}%"></i></div><p class="pop-likelab">${Math.round(s * 100)}% like yours</p>` : ''}`;
  }
  function showPop(el, d, s, isMe) {
    pop.innerHTML = describe(d, s, isMe);
    pop.classList.add('show');
    const r = el.getBoundingClientRect();
    const pw = pop.offsetWidth, ph = pop.offsetHeight;
    const x = r.left + r.width / 2 - pw / 2;
    let y = r.top - ph - 12;
    if (y < 8) y = r.bottom + 8;
    pop.style.left = Math.max(8, Math.min(innerWidth - pw - 8, x)) + 'px';
    pop.style.top = Math.max(8, Math.min(innerHeight - ph - 8, y)) + 'px';
    document.querySelectorAll('.cupb.active').forEach((t) => t.classList.remove('active'));
    el.classList.add('active');
  }
  function hidePop() { pop.classList.remove('show'); pinned = null; document.querySelectorAll('.cupb.active').forEach((t) => t.classList.remove('active')); }

  /* lay the cups along the counter (in counter-layer coordinates) */
  function build(host, me, rel, { x0, gap, w, rows = 1, floorY }) {
    let row = host.querySelector('.cuprow');
    if (!row) { row = document.createElement('div'); row.className = 'cuprow'; host.appendChild(row); }
    row.innerHTML = '';
    const h = w * (70 / 60);
    const all = [{ d: me, s: 1, me: true }, ...rel];
    const frag = document.createDocumentFragment();
    all.forEach((o, i) => {
      const t = document.createElement('button');
      t.type = 'button';
      t.className = 'cupb' + (o.me ? ' is-me' : i === 1 ? ' is-closest' : '');
      // rows go back across the counter: the back rows sit a little higher, a little smaller, a little darker
      const col = Math.floor(i / rows), r = i % rows, k = Math.pow(0.9, r);
      const cw = w * k, ch = h * k;
      t.style.cssText = `left:${x0 + col * gap + (r * gap) / rows}px;top:${floorY - ch - r * w * 0.26}px;width:${cw}px;height:${ch}px;z-index:${10 - r};` + (r ? `filter:brightness(${1 - r * 0.06});` : '');
      t.setAttribute('aria-label', o.me ? 'Your chai' : `Reader ${i}: ${(o.d.name || 'chai').trim()}`);
      t.innerHTML = cupSVG(o.d.vessel, X.cupColour(o.d.milk), o.d.id || 'me') + (o.me ? '<span class="ctag">You</span>' : i === 1 ? '<span class="ctag">Closest</span>' : '');
      t._o = o;
      // hover always wins: the cup under the mouse shows its reader; moving off returns to a tapped one, if any
      t.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') showPop(t, o.d, o.s, o.me); });
      t.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'mouse') return; if (pinned && pinned !== t) showPop(pinned, pinned._o.d, pinned._o.s, pinned._o.me); else if (!pinned) hidePop(); });
      t.addEventListener('click', (e) => {
        e.stopPropagation();
        if (pinned === t) { hidePop(); return; }
        pinned = t;
        showPop(t, o.d, o.s, o.me);
      });
      frag.appendChild(t);
    });
    row.appendChild(frag);
    return all.length;
  }
  /* the counter slides under a still mouse while scrolling: show whichever cup is now under it */
  const mouse = { x: -1, y: -1 };
  window.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { mouse.x = e.clientX; mouse.y = e.clientY; } }, { passive: true });
  function hoverAt() {
    if (mouse.x < 0) return;
    const el = document.elementFromPoint(mouse.x, mouse.y);
    const t = el && el.closest && el.closest('.cupb');
    if (t && t._o) { pinned = null; showPop(t, t._o.d, t._o.s, t._o.me); }
    else hidePop();
  }
  function clear(host) { const row = host.querySelector('.cuprow'); if (row) row.innerHTML = ''; hidePop(); }
  document.addEventListener('click', (e) => { if (!pop.contains(e.target)) hidePop(); });

  window.CROWD = { build, clear, hidePop, hoverAt, cupSVG };
})();
