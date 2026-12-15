// @ts-nocheck — the book engine is ported as-is from the tested web build; the public API below is fully typed (see types.ts).
/*
 * My Body, My Bubble · interactive picture-book engine for ages 6–10.
 * Pages are the book's own art; the reader adds ElevenLabs narration with a word-by-word glow, a story camera that
 * follows the panel being read, living cut-outs, tap-to-hear, games, a bubble-friend maker and stickers.
 * mountBook() renders inside `root` (which must contain the markup from BookShell) and returns a cleanup function.
 */
import type { MountOptions } from './types';
import { SHELL } from './shell';

export function mountBook(opts: MountOptions): () => void {
  const root = opts.root;
  const BASE = (opts.assetBase || '/my-body-my-bubble/').replace(/\/?$/, '/');
  const ctl = new AbortController();
  let dead = false;
  root.innerHTML = SHELL;

  const $ = (s: string, r: ParentNode = root): any => r.querySelector(s), $$ = (s: string, r: ParentNode = root): any[] => [...r.querySelectorAll(s)];
  const KEY = opts.storageKey ?? 'mbmb-book-v1';
  let S: any = {};
  try { S = JSON.parse(localStorage.getItem(KEY) || '{}') } catch (e) {}
  if (opts.initialState && typeof opts.initialState === 'object') {
    const r: any = opts.initialState;
    S = {
      ...r,
      ...S,
      stickers: { ...(r.stickers || {}), ...(S.stickers || {}) },
      spot: { ...(r.spot || {}), ...(S.spot || {}) },
      chup: { ...(r.chup || {}), ...(S.chup || {}) },
      ff: { ...(r.ff || {}), ...(S.ff || {}) },
      stars: { ...(r.stars || {}), ...(S.stars || {}) },
      miss: { ...(r.miss || {}), ...(S.miss || {}) },
      seen: { ...(r.seen || {}), ...(S.seen || {}) },
      done: { ...(r.done || {}), ...(S.done || {}) },
      promise: { ...(r.promise || {}), ...(S.promise || {}) },
      at: Math.max(Number(r.at || 0), Number(S.at || 0)),
    };
  }
  S.stickers ??= {}; S.spot ??= {}; S.mode ??= null; S.follow ??= true; S.sfx ??= true; S.rate ??= 1; S.at ??= 0;
  S.chup ??= {}; S.ff ??= {}; S.stars ??= {}; S.miss ??= {}; S.seen ??= {}; S.done ??= {}; S.hand ??= []; S.promise ??= {};
  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify(S)) } catch (e) {}
    try { opts.onStateChange?.(S) } catch (e) {}
  };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let fullPlay = false, BOOK, PAGES = [], cur = -1, pageEl = null, playing = false, segIdx = -1, wordEl = null, rafId = 0, busy = false, pendingAct = null;
  const stage = $('#stage'), ov = $('#ov'), app = $('#app');
  const WHO = {N: ['Storyteller', '#6a4fb3'], T: ['Tara', '#e8564a'], B: ['Bubbli', '#3b9be0'], J: ['Jugnu', '#c98a00'], K: ['Kabir', '#e07b2a'], P: ['Papa', '#2f7fb0'], M: ['Mumma', '#d6336c'], D: ['Dadi', '#8a5a2b'], W: ['Nani', '#8a5a2b'],
    G: ['Gigi', '#2fa58a'], Z: ['Zoya', '#b0489a'], E: ['Rhea', '#b0489a'], H: ['Vihaan', '#2f7fb0'], V: ["Rao Ma'am", '#5a3fa3'], S: ['Sister Grace', '#2f7fb0'], A: ['Coach Arjun', '#2f7fb0'],
    U: ["Uncle D'Souza", '#2f7fb0'], X: ['Bade Mama', '#b45a1e'], Y: ['Shabnam aunty', '#b0489a'], F: ['Fufaji', '#6d5f86'], Q: ['Bua', '#6d5f86'], C: ['Chupchap', '#6d7384']};
  const cap = document.createElement('div'); cap.id = 'cap'; cap.setAttribute('aria-live', 'polite'); app.appendChild(cap);
  let capSeg = -1;
  function capShow(list) {   // list of segment indexes to show as readable text (phones)
    const p = PAGES[cur]; if (!p) { cap.innerHTML = ''; return }
    cap.innerHTML = list.map(k => { const s = p.segs[k], [n, c] = WHO[s.v] || WHO.N;
      return `<p class="cl" data-s="${k}"><b style="color:${c}">${n}</b>${s.words.map((w, j) => `<span data-j="${j}">${w[0]}</span>`).join(' ')}${s.act === 'say' ? ' <i>🎤</i>' : ''}</p>` }).join('');
    cap.scrollTop = 0;
  }
  function capWord(k, j) { if (k !== capSeg) { capSeg = k; $$('.cl', cap).forEach(e => e.classList.toggle('now', +e.dataset.s === k)); const el = $(`.cl[data-s="${k}"]`, cap); if (el) el.scrollIntoView({block: 'nearest'}) } $$('.cl span.on', cap).forEach(e => e.classList.remove('on')); if (j >= 0) { const w = $(`.cl[data-s="${k}"] span[data-j="${j}"]`, cap); if (w) w.classList.add('on') } }
  cap.addEventListener('click', e => { const l = e.target.closest('.cl'); if (!l) return; const k = +l.dataset.s, s = PAGES[cur].segs[k]; if (s.act === 'say') { pauseNarr(); return sayIt(s, k) } playRange(s.t0, s.t1, k) });

  /* ---------------- sound: synthesized effects (no files) ---------------- */
  let AC = null;
  const ac = () => (AC ??= new (window.AudioContext || window.webkitAudioContext)());
  function tone(type, f0, f1, dur, vol = .18, delay = 0) {
    const c = ac(), t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(f1, 1), t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + .05);
  }
  function noise(dur, f, q, vol = .2, delay = 0, sweep) {
    const c = ac(), t = c.currentTime + delay, n = c.createBufferSource(), b = c.createBuffer(1, c.sampleRate * dur, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    n.buffer = b; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.setValueAtTime(f, t); if (sweep) bp.frequency.exponentialRampToValueAtTime(sweep, t + dur); bp.Q.value = q;
    const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    n.connect(bp).connect(g).connect(c.destination); n.start(t);
  }
  const SFX = {
    bloop() { tone('sine', 260, 820, .16, .22); tone('sine', 520, 1300, .12, .1, .07) },
    pop() { noise(.07, 1800, 1.2, .35); tone('sine', 900, 300, .06, .1) },
    boing() { const c = ac(), t = c.currentTime, o = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(420, t + .5); l.frequency.value = 18; lg.gain.setValueAtTime(60, t); lg.gain.exponentialRampToValueAtTime(1, t + .6);
      l.connect(lg).connect(o.frequency); g.gain.setValueAtTime(.2, t); g.gain.exponentialRampToValueAtTime(.001, t + .65); o.connect(g).connect(c.destination); o.start(t); l.start(t); o.stop(t + .7); l.stop(t + .7) },
    chime() { tone('triangle', 1320, 1310, .7, .12); tone('sine', 1760, 1750, .9, .08, .08); tone('sine', 2640, 2630, .6, .04, .16) },
    tingle() { for (let i = 0; i < 6; i++) tone('sine', 1500 + Math.random() * 1400, 1500 + Math.random() * 1400, .25, .06, i * .07) },
    sparkle() { for (let i = 0; i < 4; i++) tone('sine', 2000 + i * 300, 2100 + i * 300, .18, .05, i * .05) },
    whoosh() { noise(.55, 400, .8, .16, 0, 2400) },
    snore() { noise(.9, 220, 2, .05); },
    squeak() { tone('square', 900, 1300, .09, .04); tone('square', 1300, 900, .09, .04, .1) },
    ring() { for (let i = 0; i < 8; i++) tone('sine', 2100, 2080, .06, .06, i * .07) },
    giggle() { [700, 820, 760, 900, 820].forEach((f, i) => tone('sine', f, f * 1.15, .08, .08, i * .09)) },
    hum() { tone('sine', 140, 150, .5, .05) },
    yay() { [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f, .3, .1, i * .1)) },
    tap() { tone('sine', 600, 900, .06, .06) },
    turn() { noise(.35, 900, .7, .1, 0, 3000); tone('sine', 400, 1200, .25, .05, .05) },
  };
  const sfx = n => { if (dead || !S.sfx) return; try { (SFX[n] || SFX.tap)() } catch (e) {} };

  /* voice clips */
  const CLIP = {};
  /* one voice at a time: a new clip stops the one still talking (and lets whatever waited for it carry on) */
  let curClip = null;
  function clip(name, rate = 1) {
    if (dead) return Promise.resolve();
    if (curClip) { const c = curClip; curClip = null; c.a.pause(); c.res() }
    return new Promise(res => {
      const a = CLIP[name] ||= new Audio(`${BASE}audio/x/${name}.mp3`); a.playbackRate = rate; a.currentTime = 0;
      const me = {a, res}; curClip = me; const end = () => { if (curClip === me) curClip = null; res() };
      a.onended = end; a.onerror = end; a.play().catch(end);
    });
  }

  /* ---------------- particles ---------------- */
  const fxc = $('#fx'), fx = fxc.getContext('2d'), skyc = $('#sky'), sky = skyc.getContext('2d');
  let P = [], SKY = [], DPR = 1;
  function sizeCanvas() { DPR = Math.min(2, devicePixelRatio || 1); for (const c of [fxc, skyc]) { c.width = innerWidth * DPR; c.height = innerHeight * DPR } }
  function bubbleAt(ctx, x, y, r, a = 1, hue = 0) {
    ctx.save(); ctx.globalAlpha = a;
    const g = ctx.createRadialGradient(x - r * .35, y - r * .35, r * .1, x, y, r);
    g.addColorStop(0, '#ffffffee'); g.addColorStop(.35, `hsla(${290 + hue},90%,92%,.35)`); g.addColorStop(.85, `hsla(${190 + hue},90%,80%,.25)`); g.addColorStop(1, `hsla(${320 + hue},90%,75%,.7)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.strokeStyle = '#ffffffaa'; ctx.lineWidth = Math.max(1, r * .06); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x - r * .38, y - r * .4, r * .18, r * .1, -.7, 0, 7); ctx.fill(); ctx.restore();
  }
  function star(ctx, x, y, r, rot, col) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * .45 : r, a = i * Math.PI / 5; ctx.lineTo(Math.sin(a) * rr, -Math.cos(a) * rr) } ctx.closePath(); ctx.fill(); ctx.restore() }
  function emit(kind, x, y, n = 12, o = {}) {
    for (let i = 0; i < n; i++) {
      const a = o.angle ?? Math.random() * Math.PI * 2, sp = (o.speed ?? 3) * (.4 + Math.random());
      P.push({kind, x, y, vx: Math.cos(a) * sp + (o.vx || 0) + (o.spread ? (Math.random() - .5) * o.spread : 0), vy: Math.sin(a) * sp + (o.vy || 0), r: (o.size ?? 8) * (.5 + Math.random()), life: 0, max: (o.life ?? 70) * (.7 + Math.random() * .6), rot: Math.random() * 6, vr: (Math.random() - .5) * .2,
        col: o.col || ['#ff7aa8', '#ffc93c', '#7cc4f2', '#8f73e8', '#5cc7b0', '#ff9a5c'][i % 6], g: o.g ?? .05, hue: Math.random() * 60, txt: o.txt});
    }
  }
  function tick() {
    if (dead) return;
    fx.setTransform(DPR, 0, 0, DPR, 0, 0); fx.clearRect(0, 0, innerWidth, innerHeight);
    P = P.filter(p => p.life < p.max);
    for (const p of P) {
      p.life++; p.x += p.vx; p.y += p.vy; p.vy += p.g; p.rot += p.vr; const k = 1 - p.life / p.max;
      if (p.kind === 'bubble') { p.vx += Math.sin(p.life / 9) * .03; bubbleAt(fx, p.x, p.y, p.r, Math.min(1, k * 2), p.hue); if (p.life === Math.floor(p.max) - 1 && p.r > 6) emit('spark', p.x, p.y, 3, {size: 3, life: 18, g: 0}) }
      else if (p.kind === 'confetti') { fx.save(); fx.translate(p.x, p.y); fx.rotate(p.rot); fx.globalAlpha = Math.min(1, k * 3); fx.fillStyle = p.col; fx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); fx.restore() }
      else if (p.kind === 'star') { fx.globalAlpha = Math.min(1, k * 2); star(fx, p.x, p.y, p.r, p.rot, p.col); fx.globalAlpha = 1 }
      else if (p.kind === 'spark') { fx.globalAlpha = k; fx.fillStyle = '#fff6b0'; fx.beginPath(); fx.arc(p.x, p.y, p.r * k + .5, 0, 7); fx.fill(); fx.globalAlpha = 1 }
      else if (p.kind === 'zzz') { fx.globalAlpha = Math.min(1, k * 1.5); fx.fillStyle = '#7d5fd0'; fx.font = `700 ${p.r * 2}px Fredoka`; fx.fillText('z', p.x, p.y); fx.globalAlpha = 1 }
      else if (p.kind === 'heart') { fx.globalAlpha = Math.min(1, k * 2); fx.fillStyle = p.col; fx.font = `${p.r * 2.4}px serif`; fx.fillText('♥', p.x, p.y); fx.globalAlpha = 1 }
    }
    // ambient sky bubbles
    sky.setTransform(DPR, 0, 0, DPR, 0, 0); sky.clearRect(0, 0, innerWidth, innerHeight);
    if (!reduce && SKY.length < 14 && Math.random() < .03) SKY.push({x: Math.random() * innerWidth, y: innerHeight + 30, r: 6 + Math.random() * 22, v: .3 + Math.random() * .6, w: Math.random() * 6, h: Math.random() * 60});
    SKY = SKY.filter(b => b.y > -40);
    for (const b of SKY) { b.y -= b.v; b.x += Math.sin((b.y + b.w * 50) / 60) * .4; bubbleAt(sky, b.x, b.y, b.r, .55, b.h) }
    ambient();
    requestAnimationFrame(tick);
  }
  /* page-space → screen-space */
  function toScreen(fx_, fy_) { const art = pageEl && $('.cam', pageEl); if (!art) return [innerWidth / 2, innerHeight / 2]; const r = art.getBoundingClientRect(); return [r.left + fx_ * r.width, r.top + fy_ * r.height] }
  let lastAmb = 0;
  function ambient() {
    if (!pageEl || reduce) return; const now = performance.now(); if (now - lastAmb < 900) return; lastAmb = now; const p = PAGES[cur];
    if (p.id === 4) { const [x, y] = toScreen(.3, .62); emit('zzz', x, y, 1, {angle: -1.2, speed: .7, size: 8, life: 120, g: -.002}); if (Math.random() < .6) { const [mx, my] = toScreen(.44, .2); emit('bubble', mx, my, 1, {angle: -.6, speed: .8, size: 7, life: 140, g: -.004}) } }
    for (const a of p.actors) if (/^jug|jlight/.test(a.id) && Math.random() < .35) { const [x, y] = toScreen(a.x, a.y); emit('spark', x, y, 2, {size: 2.5, life: 40, g: -.01, speed: .8}) }
  }

  /* ---------------- layout + camera ---------------- */
  let PW = 0, PH = 0, OX = 0, OY = 0, SW = 0, SH = 0;
  function layout() {
    sizeCanvas(); SW = stage.clientWidth; SH = stage.clientHeight; const pad = SW < 600 ? 8 : 20;
    const fit = A => { const w = Math.min(SW - pad * 2, (SH - pad * 2) * A), h = w / A; return [w, h, (SW - w) / 2, (SH - h) / 2] };
    for (const el of $$('.page', stage)) { const [w, h, x, y] = fit(PAGES[+el.dataset.i].asp); Object.assign(el.style, {left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px'}) }
    if (PAGES[cur]) [PW, PH, OX, OY] = fit(PAGES[cur].asp);
    if (pageEl) camTo(curFocus, true);
  }
  let curFocus = null;
  const PHONE = () => innerWidth < 700 && innerHeight > innerWidth * 1.15;      // portrait phone: guided panel view
  const LOWH = () => innerHeight < 520 && innerWidth > innerHeight;               // landscape phone: full-bleed page
  let CAM = {s: 1, tx: 0, ty: 0}, panMode = false;
  function clampCam(s, tx, ty) {
    const W = s * PW, H = s * PH;
    tx = W >= SW ? Math.min(-OX, Math.max(SW - OX - W, tx)) : (SW - W) / 2 - OX;
    ty = H >= SH ? Math.min(-OY, Math.max(SH - OY - H, ty)) : (SH - H) / 2 - OY;
    return [tx, ty];
  }
  function applyCam(snap) {
    const cam = $('.cam', pageEl); cam.classList.toggle('snap', !!snap);
    cam.style.transform = `translate(${CAM.tx}px,${CAM.ty}px) scale(${CAM.s})`;
    pageEl.classList.toggle('zoomed', CAM.s > 1.02);
  }
  function camTo(f, snap) {
    curFocus = f; if (!pageEl) return;
    let s = 1, tx = 0, ty = 0; panMode = false;
    const phone = PHONE(), maxZ = phone ? 4.2 : LOWH() ? 2.2 : (SW / PW > 1.15 ? 1.9 : 1.55);
    if (f === 'cover') {                       // fill the screen height; drag sideways to look around
      s = SH / PH; panMode = true; tx = (SW - s * PW) / 2 - OX; ty = (SH - s * PH) / 2 - OY;
    } else if (f && (S.follow || phone)) {
      const rw = (f[2] - f[0]) * PW, rh = (f[3] - f[1]) * PH;
      s = Math.max(1, Math.min(maxZ, Math.min(SW / rw, SH / rh) * (phone ? .97 : .92)));
      const cx = (f[0] + f[2]) / 2 * PW, cy = (f[1] + f[3]) / 2 * PH;
      tx = SW / 2 - OX - s * cx; ty = SH / 2 - OY - s * cy;
    }
    [tx, ty] = clampCam(s, tx, ty); CAM = {s, tx, ty};
    applyCam(snap);
    $('.cam', pageEl).style.setProperty('--z', (1 / s).toFixed(3));
    const v = $('.vig', pageEl);
    if (v) { const on = phone && Array.isArray(f) && s > 1.05; v.classList.toggle('on', on); if (on) Object.assign(v.style, {left: f[0] * 100 + '%', top: f[1] * 100 + '%', width: (f[2] - f[0]) * 100 + '%', height: (f[3] - f[1]) * 100 + '%'}) }
    app.classList.toggle('panning', panMode);
  }
  function capShot(n) { const L = shotsOf(PAGES[cur]), a = L[n].k, b = n + 1 < L.length ? L[n + 1].k : PAGES[cur].segs.length; capShow(Array.from({length: b - a}, (_, i) => a + i)) }
  /* shots: the panels a page is read in (used for the phone's guided view) */
  let shot = -1;
  function shotsOf(p) {
    if (p._shots) return p._shots; const L = [];
    p.segs.forEach((s, k) => { const r = s.act === 'spot' ? 'cover' : (s.focus || (s.area ? [Math.max(0, s.area[0] - .05), Math.max(0, s.area[1] - .1), Math.min(1, s.area[2] + .05), Math.min(1, s.area[3] + .1)] : null)); if (!r) return; const last = L[L.length - 1]; if (!last || JSON.stringify(last.r) !== JSON.stringify(r)) L.push({r, k}) });
    return (p._shots = L);
  }
  function goShot(n) {
    const L = shotsOf(PAGES[cur]); shot = n;
    if (n < 0) { camTo(null); capShow([]); return }
    capShot(n);
    camTo(L[n].r);
    if (S.mode === 'me' && !playing && !ov.firstChild) playFrom(L[n].k);
  }

  /* small drawn sprites the ebook adds to the art (hidden fireflies, a Chupchap where the art has none, spot-it extras) */
  const SPRITE = {
    ff: `<svg viewBox="0 0 40 40" class="spr"><circle cx="20" cy="22" r="15" fill="#fff6a8" opacity=".55"/><ellipse cx="14" cy="15" rx="7" ry="4.5" fill="#e9f6ff" opacity=".9" transform="rotate(-30 14 15)"/><ellipse cx="26" cy="15" rx="7" ry="4.5" fill="#e9f6ff" opacity=".9" transform="rotate(30 26 15)"/><ellipse cx="20" cy="25" rx="6" ry="8" fill="#ffd23f"/><circle cx="20" cy="15" r="5" fill="#7a5a2e"/><circle cx="18.3" cy="14.4" r="1.1" fill="#fff"/><circle cx="21.7" cy="14.4" r="1.1" fill="#fff"/><path d="M18 10 l-3 -5 M22 10 l3 -5" stroke="#7a5a2e" stroke-width="1.4"/></svg>`,
    chup: `<svg viewBox="0 0 80 60" class="spr"><path d="M16 50 C2 50 2 32 15 31 C13 18 30 12 37 21 C42 9 62 11 62 26 C76 25 78 47 64 50 Z" fill="#a8adbd" stroke="#7f8597" stroke-width="2"/><ellipse cx="33" cy="36" rx="4" ry="5" fill="#2d2f3a"/><ellipse cx="48" cy="36" rx="4" ry="5" fill="#2d2f3a"/><circle cx="34.3" cy="34" r="1.4" fill="#fff"/><circle cx="49.3" cy="34" r="1.4" fill="#fff"/><path d="M36 44 q5 -2 9 0" stroke="#2d2f3a" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M58 40 q3 1 4 4" stroke="#7f8597" stroke-width="2" fill="none"/></svg>`,
    star: `<svg viewBox="0 0 40 40" class="spr"><path d="M20 3 L25 14.5 L37.5 15.5 L28 24 L31 36.5 L20 30 L9 36.5 L12 24 L2.5 15.5 L15 14.5 Z" fill="#ffc93c" stroke="#d99a00" stroke-width="2" stroke-linejoin="round"/><path d="M14 13 l4 -1" stroke="#fff" stroke-width="2" stroke-linecap="round"/><rect x="17" y="30" width="6" height="7" rx="2" fill="#b9a3ee"/></svg>`,
    cloud: `<svg viewBox="0 0 80 60" class="spr"><path d="M16 48 C3 48 3 31 16 30 C14 17 31 12 38 21 C43 9 62 12 62 26 C75 26 77 46 63 48 Z" fill="#eef1fb" stroke="#b7bfd8" stroke-width="2"/><path d="M29 35 q4 3 8 0 M44 35 q4 3 8 0" stroke="#59607a" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M37 42 q3 2 6 0" stroke="#59607a" stroke-width="2" fill="none" stroke-linecap="round"/><text x="62" y="16" font-size="12" font-family="Fredoka" font-weight="700" fill="#7d5fd0">z</text><text x="70" y="8" font-size="9" font-family="Fredoka" font-weight="700" fill="#7d5fd0">z</text></svg>`,
  };

  /* ---------------- page rendering ---------------- */
  function buildPage(i) {
    const p = PAGES[i], el = document.createElement('div'); el.className = 'page'; el.dataset.i = i;
    const A = p.asp;
    let h = `<div class="cam"><img class="art" src="${p.img}" alt="${p.title}" draggable="false"><div class="layer actors">`;
    for (const a of p.actors) {
      const rw = a.r, rh = a.r * A, w = 2 * rw, hh = 2 * rh;
      h += `<div class="actor i-${a.idle}${/glow|jug|jlight|tummy/.test(a.id + a.idle) ? ' glowy' : ''}" data-a="${a.id}" style="left:${(a.x - rw) * 100}%;top:${(a.y - rh) * 100}%;width:${w * 100}%;height:${hh * 100}%;animation-delay:${(-Math.random() * 3).toFixed(2)}s">`
        + `<img src="${p.img}" alt="" style="width:${100 / w}%;height:${100 / hh}%;left:${-(a.x - rw) / w * 100}%;top:${-(a.y - rh) / hh * 100}%"></div>`;
    }
    h += `</div><div class="layer areas">`;
    const mk = [];
    p.segs.forEach((s, k) => { if (!s.area) return; const near = mk.some(([x, y]) => Math.abs(x - s.area[2]) < .06 && Math.abs(y - s.area[1]) < .08); if (!near) mk.push([s.area[2], s.area[1]]);
      h += `<div class="area tapme${s.act ? ' act' : ''}${near ? ' nomk' : ''}" data-s="${k}" style="left:${s.area[0] * 100}%;top:${s.area[1] * 100}%;width:${(s.area[2] - s.area[0]) * 100}%;height:${(s.area[3] - s.area[1]) * 100}%"></div>` });
    h += `</div><div class="layer words">`;
    p.segs.forEach((s, k) => s.words.forEach((w, j) => { if (w[1]) { const [x0, y0, x1, y1] = w[1]; h += `<span class="w" data-s="${k}" data-w="${j}" style="left:${x0 * 100 - .3}%;top:${y0 * 100 - .4}%;width:${(x1 - x0) * 100 + .6}%;height:${(y1 - y0) * 100 + .8}%"></span>` } }));
    h += `</div><div class="layer spots">`;
    const circ = (x, y, r) => `left:${(x - r) * 100}%;top:${(y - r * A) * 100}%;width:${r * 200}%;height:${r * A * 200}%`;
    for (const sp of p.spot) h += `<button class="spot${(S.spot[p.id] || {})[sp.id] ? ' found' : ''}" data-sp="${sp.id}" aria-label="${sp.label}" style="${circ(sp.x, sp.y, sp.r)}">${sp.sprite ? SPRITE[sp.sprite] : ''}</button>`;
    if (p.chup) h += `<button class="chup${S.chup[p.id] ? ' found' : ''}${p.chup.sprite ? ' sprite' : ''}" aria-label="Chupchap" style="${circ(p.chup.x, p.chup.y, p.chup.r)}">${p.chup.sprite ? SPRITE.chup : ''}</button>`;
    if (p.firefly && !S.ff[p.id]) h += `<button class="ffly" aria-label="A hidden firefly" style="${circ(p.firefly[0], p.firefly[1], .022)}">${SPRITE.ff}</button>`;
    for (const l of p.link || []) h += `<button class="plink" data-to="${l.to}" aria-label="Go to page" style="${circ(l.x, l.y, l.r)}"></button>`;
    for (const m of p.missions || []) h += `<span class="mtick${S.miss[m.k] ? ' on' : ''}" data-m="${m.k}" style="${circ(m.x, m.y, .014)}"></span>`;
    h += `</div><div class="layer game"></div><div class="vig"></div><div class="dark"></div></div>`;
    if (i > 0 && !S.rh) { h += `<div class="rotate-hint">📱↻ Turn sideways for a bigger page</div>`; S.rh = 1; save() }
    el.innerHTML = h;
    return el;
  }
  function setDots() { const p = PAGES[cur]; $('#dots').innerHTML = `<i style="width:${((cur + 1) / PAGES.length * 100).toFixed(1)}%"></i>`; $('#dots').title = p ? `Page ${cur + 1} of ${PAGES.length}` : '' }
  function updateHUD() { const p = PAGES[cur]; $('#bkName').textContent = S.name ? `${S.name}'s Bubble Book` : 'My Body, My Bubble'; const n = Object.keys(S.stars).length; $('#starN').textContent = n ? '⭐' + n : '';
    if (p) $('#pgName').textContent = `${p.level && !/^Level/.test(p.title) ? (p.level < 5 ? 'Level ' + p.level : 'Finale') + ' · ' : ''}${p.title}` }

  function show(i, opt = {}) {
    if (i < 0 || i >= PAGES.length || busy) return;
    stopNarr(); closeAct();
    const prev = pageEl, el = buildPage(i), dir = i < cur ? -1 : 1;
    $('#spotfix')?.remove(); cur = i; S.at = i; save(); segIdx = -1; pageEl = el; curFocus = null; shot = -1; capSeg = -1; capShow([]);
    stage.appendChild(el); layout(); camTo(null, true); clearGame();
    for (const j of [i + 1, i + 2, i - 1]) if (PAGES[j]) { const im = new Image(); im.src = PAGES[j].img }
    const audio = new Audio(); audio.preload = 'auto'; loadAudio(audio, PAGES[i].audio); audio.playbackRate = S.rate; el._audio = audio;
    if (prev && !opt.instant) {
      busy = true; sfx('turn');
      el.style.setProperty('--wx', dir > 0 ? '92%' : '8%'); el.style.setProperty('--wy', '85%');
      el.classList.add('enter'); if (dir < 0) el.classList.add('rev'); prev.classList.add('leave');
      const [bx, by] = [dir > 0 ? innerWidth * .9 : innerWidth * .1, innerHeight * .8];
      emit('bubble', bx, by, 10, {angle: -Math.PI / 2, spread: 4, speed: 3, size: 14, life: 70, g: -.02});
      setTimeout(() => { prev.remove(); el.classList.remove('enter', 'rev'); busy = false; afterShow(opt) }, 980);
    } else { if (prev) prev.remove(); afterShow(opt) }
    S.seen[PAGES[i].id] = 1; save(); updateHUD(); setDots();
    if (S.mode === 'us' && !S.tipTap && PAGES[i].segs.some(x => x.area)) { S.tipTap = 1; save(); setTimeout(() => { gbar('<span>👆 Tip: tap any speech bubble or character to hear it!</span>'); setTimeout(() => $('#gbar')?.remove(), 4500) }, 1200) }
    $('#bPrev').disabled = i === 0 && !PHONE();
    $('#bNext').classList.remove('nudge');
  }
  function afterShow(opt) {
    const p = PAGES[cur];
    if (PHONE() && S.mode !== 'me') setTimeout(() => { if (shot < 0 && !playing) goShot(0) }, 1100);
    if (p.spot.length) spotBar();
    if (p.id === 1 && !reduce) { const a = $('[data-a="bigbubble"]', pageEl); if (a) bump(a, 'bounce') }
    if (S.mode === 'me' && opt.autoplay !== false) setTimeout(() => playFrom(0), 450);
  }

  /* ---------------- narration ---------------- */
  /* the page track is loaded whole into memory, so jumping back to a line (after an activity, or on tap) works on every
     browser and host, including ones that do not serve audio in parts */
  const AUD = {}, BLOB = {};
  function loadAudio(a, src) {
    a.src = src; a._src = src;
    (AUD[src] ||= fetch(src).then(r => r.ok ? r.blob() : Promise.reject()).then(b => BLOB[src] = URL.createObjectURL(b))).then(() => { if (a.paused) useBlob(a) }).catch(() => {});
  }
  function useBlob(a) { const u = BLOB[a._src]; if (u && a.src !== u) { a.src = u; a.load() } }
  function audioOf() { return pageEl && pageEl._audio }
  function playFrom(k) {
    if (dead) return;
    const a = audioOf(), p = PAGES[cur]; if (!a || k >= p.segs.length) return;
    ac().resume?.(); useBlob(a); a.playbackRate = S.rate; a.currentTime = p.segs[k].t0; segIdx = k - 1; fullPlay = true; singleEnd = null;
    a.play().then(() => { playing = true; app.classList.add('playing'); loop() }).catch(() => {});
    a.onended = () => { if (fullPlay) finishPage() };
  }
  function pauseNarr() { const a = audioOf(); if (a) a.pause(); playing = false; app.classList.remove('playing'); cancelAnimationFrame(rafId) }
  function stopNarr() { pauseNarr(); setWord(null); $$('.area.on', stage).forEach(e => e.classList.remove('on')); singleEnd = null }
  function loop() {
    const a = audioOf(), p = PAGES[cur]; if (!a || !playing) return;
    const t = a.currentTime;
    if (singleEnd !== null && t >= singleEnd) { pauseNarr(); setWord(null); $$('.area.on', stage).forEach(e => e.classList.remove('on')); const fn = singleDone; singleEnd = null; singleDone = null; fn && fn(); return }
    let k = -1; for (let j = p.segs.length - 1; j >= 0; j--) { const s = p.segs[j]; if (t >= s.t0 - .02 && t < s.t1 + .25) { k = j; break } }   // the latest line wins where two overlap
    if (k >= 0 && k !== segIdx) enterSeg(k);
    if (segIdx >= 0) {
      const s = p.segs[segIdx];
      if ((s.act || s.pause) && singleEnd === null && t >= s.t1 - .05) { pauseNarr(); setWord(null); runAct(s, segIdx); return }
      const w = s.words.findIndex(w => t >= w[2] && t < w[3] + .04);
      setWord(w >= 0 ? $(`.w[data-s="${segIdx}"][data-w="${w}"]`, pageEl) : null); capWord(segIdx, w);
    }
    rafId = requestAnimationFrame(loop);
  }
  function enterSeg(k) {
    segIdx = k; const s = PAGES[cur].segs[k];
    $$('.area.on', pageEl).forEach(e => e.classList.remove('on')); const ar = $(`.area[data-s="${k}"]`, pageEl); if (ar) ar.classList.add('on');
    const portrait = innerHeight > innerWidth * 1.2 && innerWidth < 700;
    const near = s.area && portrait ? [Math.max(0, s.area[0] - .06), Math.max(0, s.area[1] - .12), Math.min(1, s.area[2] + .06), Math.min(1, s.area[3] + .12)] : null;
    if (singleEnd === null) { if (s.act === 'spot') { if (PHONE()) camTo('cover') } else camTo(s.focus || near) }
    const L = shotsOf(PAGES[cur]); const sh = L.findIndex((x, n) => x.k <= k && (n === L.length - 1 || L[n + 1].k > k)); if (sh >= 0 && (sh !== shot || !$(`.cl[data-s="${k}"]`, cap))) { shot = sh; capShot(sh) } capWord(k, -1);
    for (const f of s.fx || []) fire(f);
    const p = PAGES[cur];
    if (p.lightsout === s.id) setTimeout(() => { if (segIdx === k) lights(true) }, 2600);
    if (p.lightsout && k > 0 && p.segs[k - 1].id === p.lightsout) setTimeout(() => { const d = $('.dark', pageEl); if (d) d.classList.add('candle') }, 400);
    if (p.lightson === s.id) setTimeout(() => lights(false), 1800);
  }
  function setWord(el) { if (wordEl === el) return; if (wordEl) wordEl.classList.remove('on'); wordEl = el; if (el) el.classList.add('on') }
  function fire(f) {
    if (f.startsWith('@')) {
      if (f === '@tingle') { sfx('tingle'); const [x, y] = toScreen(.4, .8); emit('spark', x, y, 26, {size: 4, life: 60, g: -.02, speed: 2.4}) }
      if (f === '@stream') { const [mx, my] = toScreen(.27, .56); emit('bubble', mx, my, 18, {angle: -.35, speed: 4, size: 12, life: 120, g: -.01, spread: 2}); sfx('bloop'); setTimeout(() => sfx('pop'), 500); setTimeout(() => sfx('pop'), 750) }
      return;
    }
    const [id, anim] = f.split(':'), el = $(`[data-a="${id}"]`, pageEl); if (!el) return;
    bump(el, anim);
    const s = {bounce: 'bloop', boing: 'boing', giggle: 'giggle', pop: 'pop', flare: 'chime', rainbow: 'sparkle', blinkglow: 'chime', hop: 'giggle', puff: 'hum'}[anim]; if (s) sfx(s);
    const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (anim === 'rainbow' || anim === 'flare' || anim === 'blinkglow') emit('star', x, y, 12, {size: 7, life: 50, g: 0, speed: 2.5, col: '#ffd84a'});
    if (anim === 'bounce' || anim === 'boing') emit('bubble', x, y, 6, {size: 7, speed: 2.5, life: 60, g: -.02});
    if (anim === 'pop') emit('confetti', x, y, 14, {size: 9, speed: 4, life: 60});
    const b = $('#buddy'); if (!b.hidden && (anim === 'bounce' || anim === 'boing')) bump(b, 'bounce');
  }
  function bump(el, anim) { el.classList.remove('a-' + anim); void el.offsetWidth; el.classList.add('a-' + anim); setTimeout(() => el.classList.remove('a-' + anim), 2300) }
  let singleEnd = null, singleDone = null;
  function playRange(t0, t1, k, done) {
    const a = audioOf(); if (!a) return; pauseNarr(); ac().resume?.(); useBlob(a);
    a.playbackRate = S.rate; a.currentTime = t0; fullPlay = false; singleEnd = t1; singleDone = done || null; segIdx = -1;
    if (k !== undefined) { enterSeg(k) }
    a.play().then(() => { playing = true; app.classList.add('playing'); loop() }).catch(() => {});
  }
  function finishPage() {
    pageDone();
    pauseNarr(); setWord(null); camTo(null); $$('.area.on', stage).forEach(e => e.classList.remove('on'));
    if (S.mode !== 'me') { $('#bNext').classList.add('nudge'); return }
    const p = PAGES[cur];
    if (p.spot.length && !spotDone()) { $('#bNext').classList.add('nudge'); return }
    if (cur === PAGES.length - 1) { setTimeout(() => theEnd(), 900); return }
    $('#bNext').classList.add('nudge');
    setTimeout(() => { if (S.mode === 'me' && !ov.firstChild && !playing) show(cur + 1) }, 2200);
  }

  function pageDone() {
    const p = PAGES[cur]; if (!p) return; mission(FINISH[p.id]); if (p.earns) mission(p.earns);
    if (p.complete && !S.stars[p.complete] && !p.segs.some(s => s.act === 'star')) { S.stars[p.complete] = new Date().toISOString(); earn('l' + p.complete); save(); updateHUD() }
  }
  /* the end: a certificate with her name, then the bubble-friend maker */
  function theEnd() {
    pageDone(); stopNarr(); camTo(null);
    const n = Object.keys(S.stickers).length;
    const el = sheet(`<div class="card cert"><div class="ribbon">Safety Superhero</div><h2>${S.name || 'You'}</h2><p>read <b>My Body, My Bubble</b> and learned:</p>
      <p class="mantra">My body is mine, my voice is strong,<br>and in my family bubble, I ALWAYS belong!</p>
      <div class="badges">${[1, 2, 3, 4, 5].map(L => `<span class="${S.stars[L] ? 'on' : ''}">${BADGE[L][0]}<small>${BADGE[L][1]}</small></span>`).join('')}</div>
      <p class="small">${n} stickers · ${Object.keys(S.chup).length} Chupchaps found · ${Object.keys(S.ff).length}/5 fireflies</p>
      <div class="row">${S.buddy ? '' : '<button class="bigbtn coral" id="mk">Make my bubble friend <span class="em">🫧</span></button>'}<button class="bigbtn" id="stk">My stickers <span class="em">🏷️</span></button></div>
      <p class="small">Next from Infano: <b>My Body, My Roadmap</b></p></div>`, 'clear');
    celebrate($('.ribbon', el), 120); clip('the_end');
    const mk = $('#mk', el); if (mk) mk.onclick = openMaker; $('#stk', el).onclick = () => openStickers();
  }
  function lights(off) { const d = $('.dark', pageEl); if (!d) return; d.classList.toggle('on', off); if (!off) { sfx('sparkle'); const [x, y] = toScreen(.5, .3); emit('star', x, y, 30, {size: 8, speed: 5, life: 70, g: 0, col: '#ffe066'}) } else sfx('whoosh') }

  /* ---------------- activities inside the story ---------------- */
  function closeAct() { ov.innerHTML = ''; stopMic(); pendingAct = null }
  function sheet(html, cls = '') { ov.innerHTML = `<div class="sheet ${cls}">${html}</div>`; return ov.firstChild }
  function runAct(s, k) {
    const p = PAGES[cur], A = ACTS[s.act];
    if (A) return A(s, k, p);
    if (s.pause) return pausePoint(s, k);
  }
  function resume(k) { closeAct(); clearGame(); camTo(null); if (k + 1 < PAGES[cur].segs.length) playFrom(k + 1); else finishPage() }   // after any activity the story carries on from the next line, in both reading modes
  const done = id => { S.done[id] = 1; save() };
  function mission(k) { if (!k || S.miss[k]) return; S.miss[k] = 1; save(); $$(`.mtick[data-m="${k}"]`).forEach(e => e.classList.add('on')) }
  const ACT_MISSION = {body: 'names', quiz3: 'touches', detective: 'asktell', dial: 'dial', greet33: 'menu', thanks: 'kindbrave', flags: 'hush', shadow: 'hush'};
  const FINISH = {14: 'friend', 17: 'belongs', 27: 'checkup', 38: 'askothers', 49: 'bigvoice'};
  function celebrate(el, n = 40) { const r = (el || app).getBoundingClientRect(); emit('confetti', r.left + r.width / 2, r.top + r.height / 2, n, {speed: 7, size: 10, life: 90}); emit('star', r.left + r.width / 2, r.top + r.height / 2, 14, {size: 8, speed: 4, life: 60, g: 0, col: '#ffc93c'}); sfx('yay') }
  /* a game layer over the page art: glowing targets placed on the picture itself */
  function clearTargets() { const g = pageEl && $('.layer.game', pageEl); if (g) g.innerHTML = '' }
  function clearGame() { clearTargets(); $('#gbar')?.remove(); $$('.actor.want').forEach(a => a.classList.remove('want')) }
  function target(x, y, r, html, cls = '') { const g = $('.layer.game', pageEl), A = PAGES[cur].asp, b = document.createElement('button'); b.className = 'tg ' + cls; b.style.cssText = `left:${(x - r) * 100}%;top:${(y - r * A) * 100}%;width:${r * 200}%;height:${r * A * 200}%`; b.innerHTML = html || ''; g.appendChild(b); return b }
  function gbar(html) { $('#gbar')?.remove(); const b = document.createElement('div'); b.id = 'gbar'; b.innerHTML = html; app.appendChild(b); return b }
  function nextBtn(k, label = 'Keep reading') { return `<button class="bigbtn mint" data-go>${label} <span class="em">➜</span></button>` }
  function wireGo(el, k) { $$('[data-go]', el).forEach(b => b.onclick = () => { sfx('tap'); resume(k) }) }

  /* pause points: talk together, then (optionally) peek at an idea */
  function pausePoint(s, k, extra = '') {
    const el = sheet(`<div class="card pause"><button class="x" aria-label="Close">✕</button><div class="pp">⏸ Pause point</div>
      <p class="q">${s.pause}</p><p class="small">Talk about it together. There are no wrong answers.</p>${extra}
      ${s.answer ? `<button class="link" id="peek">Peek at an idea 💡</button><p class="ans" hidden>${s.answer}</p>` : ''}
      <div class="row">${nextBtn(k)}</div></div>`, 'clear');
    $('.x', el).onclick = () => resume(k); wireGo(el, k); clip('pause_go');
    const pk = $('#peek', el); if (pk) pk.onclick = () => { $('.ans', el).hidden = false; pk.remove(); sfx('sparkle') };
    return el;
  }
  /* pick one: a small choice card (used for greetings, thank-yous, crew twin, voices) */
  function choose(k, o) {
    const el = sheet(`<div class="card choose"><button class="x" aria-label="Close">✕</button><h2>${o.title}</h2>${o.sub ? `<p>${o.sub}</p>` : ''}
      <div class="opts">${o.opts.map((x, i) => `<button class="opt" data-i="${i}"><span class="em">${x.ic}</span><b>${x.t}</b>${x.d ? `<small>${x.d}</small>` : ''}</button>`).join('')}</div>
      <p class="fb" aria-live="polite"></p><div class="row" hidden>${nextBtn(k)}</div></div>`, 'clear');
    $('.x', el).onclick = () => resume(k); wireGo(el, k); if (o.clip) clip(o.clip);
    $$('.opt', el).forEach(b => b.onclick = () => {
      const x = o.opts[+b.dataset.i]; $$('.opt', el).forEach(e => e.classList.toggle('sel', e === b));
      const ok = x.ok !== false; $('.fb', el).innerHTML = x.fb || ''; $('.fb', el).className = 'fb ' + (ok ? 'good' : 'hmm');
      if (ok) { bump(b, 'pop'); celebrate(b, 24); $('.row', el).hidden = false; o.pick && o.pick(x) } else { bump(b, 'giggle'); sfx('boing') }
      if (x.clip) clip(x.clip);
    });
    return el;
  }
  const ACTS = {
    say: (s, k) => sayIt(s, k),
    spot: () => { camTo(PHONE() ? 'cover' : null); const bar = $('.spotbar', pageEl); if (bar) bump(bar, 'pop') },
    /* Chupchap hides on some pages: find him (tap), or skip */
    chup: (s, k, p) => {
      if (!p.chup || S.chup[p.id]) return resume(k);
      camTo(PHONE() ? 'cover' : null);
      gbar(`<span>🔍 Find <b>Chupchap</b>! He's hiding somewhere on this page.</span><button class="gb" id="hint">Hint</button><button class="gb" id="skip">Skip</button>`);
      $('#hint').onclick = () => { const c = $('.chup', pageEl); c.classList.add('hint'); sfx('sparkle') };
      $('#skip').onclick = () => resume(k);
      pendingAct = k; clip('chup_find');
    },
    pause: (s, k) => pausePoint(s, k),
    name: (s, k) => {
      const el = sheet(`<div class="card"><button class="x" aria-label="Close">✕</button><h2>This book belongs to…</h2><p>Write your name (a grown-up can help).</p>
        <input class="gin" id="nm" maxlength="18" autocomplete="off" spellcheck="false" autocapitalize="words" placeholder="Your name" value="${S.name || ''}"><div class="row"><button class="bigbtn coral" id="nmok">That's me! <span class="em">⭐</span></button></div></div>`, 'clear');
      $('.x', el).onclick = () => resume(k); clip('name_ask');
      $('#nmok', el).onclick = () => { const v = $('#nm', el).value.trim(); if (v) { S.name = v.slice(0, 18); save(); celebrate($('#nmok', el)); earn('name'); updateHUD() } clip('name_ok').then(() => resume(k)) };
    },
    twin: (s, k) => choose(k, {title: 'Who are you most like?', sub: 'Every one of the crew is brave in their own way.', clip: 'twin_ask', pick: x => { S.twin = x.t; save() },
      opts: [{ic: '⭐', t: 'Tara', d: 'Curious & brave', fb: 'Brave and curious, just like Tara!'}, {ic: '🫧', t: 'Bubbli', d: 'Bouncy & kind', fb: 'Bloop! Bouncy and kind!'}, {ic: '✨', t: 'Jugnu', d: 'Wise & glowy', fb: 'Glowing with good ideas!'},
        {ic: '💜', t: 'Gigi', d: 'Bold & funny', fb: 'Bold, like a big cousin!'}, {ic: '🦖', t: 'Kabir', d: 'Silly & loud', fb: 'Silly and LOUD! PAWOO!'}]}),
    /* Top-to-toe song: tap each body part on the picture as it lights up */
    body: (s, k, p) => {
      camTo(null); let n = 0; const L = p.body;
      gbar(`<span>🎵 Tap each glowing spot: <b id="bpn">${L[0][0]}</b></span><button class="gb" id="skip">Skip</button>`); $('#skip').onclick = () => resume(k);
      const nxt = () => {
        clearTargets(); if (n >= L.length) { done('body'); mission('names'); earn('body'); $('#gbar')?.remove(); celebrate(pageEl, 60); clip('body_done').then(() => resume(k)); return }
        const [name, x, y] = L[n]; $('#bpn').textContent = name; const t = target(x, y, .03, '', 'pulse'); clip('bp_' + name);
        t.onclick = () => { sfx('bloop'); celebrate(t, 12); n++; nxt() };
      };
      nxt();
    },
    /* tap the three steps in order (Bubble Rule; Bubble Dance) */
    rule: (s, k, p) => steps(k, p.rule, 'rule', ['say_no', 'go_away', 'tell_grownup']),
    dance: (s, k, p) => steps(k, p.dance, 'dance', ['dance_no', 'dance_go', 'dance_tell']),
    greet: (s, k, p) => choose(k, {title: 'Choose YOUR hello', sub: 'Your body, your choice. Every one of these is a great hello!', clip: 'greet_ask', pick: x => { S.hello = x.t; save(); if (p.id === 33) mission('menu'); earn('hello') },
      opts: [['🤗', 'Hug'], ['✋', 'High-five'], ['👊', 'Fist bump'], ['🙏', 'Namaste'], ['👋', 'Wave'], ['😊', 'Smile']].map(([ic, t]) => ({ic, t, fb: `A ${t.toLowerCase()}! Great choice. You get to choose.`, clip: 'greet_ok'}))}),
    star: (s, k, p) => levelStar(s.level || p.level, k),
    doors: (s, k) => tapAll(k, ['dG', 'dY', 'dR'], 'Tap each door to hear what it means!', 'doors_done'),
    quiz3: (s, k, p) => quiz(k, p.quiz3.map(([t, a]) => ({t, a})), 'Which door?', () => { mission('touches'); earn('doors') }),
    detective: (s, k, p) => quiz(k, (p.cases || []).map((t, i) => ({t, a: p.detective[i][3]})), 'Door Detective!', () => { mission('asktell'); earn('detective') }),
    groom: (s, k, p) => { camTo(null); gbar(`<span>👀 Point to the groom!</span><button class="gb" id="skip">Skip</button>`); $('#skip').onclick = () => resume(k);
      const t = target(p.groom.x, p.groom.y, p.groom.r, '', 'quiet'); setTimeout(() => t.classList.add('pulse'), 6000); t.onclick = () => { celebrate(t, 30); clip('groom_ok').then(() => resume(k)) } },
    dial: (s, k) => voiceDial(k),
    shadow: (s, k) => choose(k, {title: 'Who is the shadow?', sub: 'Make a guess!', clip: 'shadow_ask', opts: [{ic: '☁️', t: 'Chupchap', d: 'a sneaky cloud', fb: 'Yes! Chupchap, who says “shhh, stay quiet”. Watch out for him!', clip: 'shadow_ok'}, {ic: '🦁', t: 'A lion', ok: false, fb: 'Hmm, lions roar. This one whispers…'}, {ic: '👻', t: 'A ghost', ok: false, fb: 'Not a ghost! It loves hushing you…'}]}),
    thanks: (s, k) => choose(k, {title: 'Say thank you YOUR way', sub: 'No kisses needed!', clip: 'thanks_ask', pick: () => { mission('kindbrave'); earn('thanks') },
      opts: [{ic: '🙏', t: 'Namaste', fb: 'Namaste! Kind AND your choice.', clip: 'greet_ok'}, {ic: '✋', t: 'High-five', fb: 'Smack! A perfect thank-you.', clip: 'greet_ok'}, {ic: '😁', t: 'A big smile', fb: 'That smile says thank you!', clip: 'greet_ok'}, {ic: '💬', t: '“Thank you!”', fb: 'Words are always enough!', clip: 'greet_ok'}]}),
    voices: (s, k, p) => choose(k, {title: 'Which voice helps Tara?', sub: 'Mouse, Tiger or Elephant?', clip: 'voices_ask',
      opts: [{ic: '🐭', t: 'Mouse', d: '“Squeak!”', ok: false, fb: 'The Mouse hides and stays quiet. That is Chupchap’s way!', clip: 'v_mouse'}, {ic: '🐯', t: 'Tiger', d: '“ROAR!”', ok: false, fb: 'The Tiger shouts and is mean. That can hurt others.', clip: 'v_tiger'},
        {ic: '🐘', t: 'Elephant', d: '“PAWOO!”', fb: 'YES! Calm, BIG and strong. Speak up without being mean.', clip: 'v_ele'}], pick: () => { earn('elephant') }}),
    sort2: (s, k) => sorter(k),
    flags: (s, k, p) => tapPoints(k, p.flags, '🚩 Tap each red flag and say its warning!', 'flag_', () => { mission('hush'); earn('flags') }),
    chips: (s, k, p) => { const el = pausePoint(s, k); el.style.display = 'none'; tapPoints(k, p.chips, '🛑 Tap the 4 warning signs!', 'chip_', () => { el.style.display = ''; earn('flags') }) },
    hand: (s, k) => helpingHand(k),
    promise: (s, k) => promiseHeart(k),
  };
  function steps(k, L, id, clips) {
    camTo(null); let n = 0;
    gbar(`<span>Tap them in order: <b id="stn">${L[0][2]}</b></span><button class="gb" id="skip">Skip</button>`); $('#skip').onclick = () => resume(k);
    const nxt = () => {
      clearTargets(); if (n >= L.length) { $('#gbar')?.remove(); done(id); earn(id); celebrate(pageEl, 70); clip(id + '_done').then(() => resume(k)); return }
      const [x, y, label] = L[n]; $('#stn').textContent = label; const t = target(x, y, .045, `<b>${n + 1}</b>`, 'pulse num');
      t.onclick = () => { sfx('pop'); celebrate(t, 16); clip(clips[n]); n++; setTimeout(nxt, 700) };
    };
    nxt();
  }
  function tapPoints(k, L, msg, clipPre, fin) {
    camTo(null); let got = 0;
    gbar(`<span>${msg} <b id="tpn">0/${L.length}</b></span><button class="gb" id="skip">Skip</button>`); $('#skip').onclick = () => resume(k);
    L.forEach(([x, y, label], i) => { const t = target(x, y, .028, '', 'pulse'); t.onclick = () => { if (t.classList.contains('ok')) return; t.classList.add('ok'); t.classList.remove('pulse'); got++; $('#tpn').textContent = `${got}/${L.length}`; sfx('chime'); celebrate(t, 10); clip(clipPre + i);
      if (got === L.length) setTimeout(() => { $('#gbar')?.remove(); clearGame(); fin && fin(); clip('all_found').then(() => { if (!ov.firstChild || ov.firstChild.style.display !== 'none') resume(k) }) }, 1300) } });
  }
  function tapAll(k, ids, msg, doneClip) {
    camTo(null); const got = new Set();
    gbar(`<span>${msg} <b id="tan">0/${ids.length}</b></span><button class="gb" id="skip">Skip</button>`); $('#skip').onclick = () => resume(k);
    ids.forEach(id => $(`[data-a="${id}"]`, pageEl)?.classList.add('want'));
    pendingAct = {k, ids, got, doneClip};
  }
  function quiz(k, Q, title, fin) {
    let n = 0, right = 0;
    const el = sheet(`<div class="card quiz"><button class="x" aria-label="Close">✕</button><h2>${title}</h2><div class="qn"></div><p class="q"></p>
      <div class="doors">${[['g', 'Green', 'Safe'], ['y', 'Yellow', 'Ask!'], ['r', 'Red', 'NO & TELL']].map(([c, t, d]) => `<button class="door d-${c}" data-c="${c}"><i></i><b>${t}</b><small>${d}</small></button>`).join('')}</div>
      <p class="fb" aria-live="polite"></p><div class="row" hidden>${nextBtn(k)}</div></div>`, 'clear');
    $('.x', el).onclick = () => resume(k); wireGo(el, k);
    const ask = () => { $('.qn', el).innerHTML = Q.map((_, i) => `<b class="${i < n ? 'ok' : i === n ? 'on' : ''}"></b>`).join(''); $('.q', el).textContent = Q[n].t; $('.fb', el).textContent = ''; $$('.door', el).forEach(d => d.disabled = false); clip('quiz_ask') };
    const FB = {g: 'Green door: safe and happy!', y: 'Yellow door: wobbly? Say WAIT and ask a grown-up.', r: 'Red door: say NO, move away and TELL!'};
    $$('.door', el).forEach(d => d.onclick = () => {
      const c = d.dataset.c, ok = c === Q[n].a; bump(d, ok ? 'pop' : 'giggle');
      if (ok) { right++; sfx('chime'); celebrate(d, 18); $('.fb', el).className = 'fb good'; $('.fb', el).textContent = '✓ ' + FB[c]; $$('.door', el).forEach(x => x.disabled = true); n++;
        const said = clip('door_' + c), wait = new Promise(r => setTimeout(r, 1200));
        Promise.all([said, wait]).then(() => new Promise(r => setTimeout(r, 450))).then(() => { if (n < Q.length) ask(); else { $('.q', el).textContent = 'Door Detective! You got them all.'; $('.qn', el).innerHTML = Q.map(() => '<b class="ok"></b>').join(''); $('.doors', el).hidden = true; $('.row', el).hidden = false; fin && fin(); celebrate(el, 60); clip('quiz_done') } }) }
      else { sfx('boing'); $('.fb', el).className = 'fb hmm'; $('.fb', el).textContent = 'Hmm, think again. How would your tummy feel?'; clip('quiz_again') }
    });
    ask();
  }
  /* Voice Dial: soft, strong, LOUD — the microphone measures loudness only; nothing is recorded */
  function voiceDial(k) {
    const lv = [['soft', '🤫 Soft', 'for secrets you can share and sleepy times', .02], ['strong', '💪 Strong', '“No, thank you.” Calm and clear', .07], ['loud', '📣 LOUD', '“STOP! I’m telling!” for emergencies', .16]];
    let n = 0;
    const el = sheet(`<div class="card dial"><button class="x" aria-label="Close">✕</button><h2>The Voice Dial</h2><p class="small">Say “STOP!” three ways. Watch the dial!</p>
      <div class="dialw"><svg viewBox="0 0 200 120"><path d="M20 110 A80 80 0 0 1 180 110" stroke="#eadcf5" stroke-width="22" fill="none"/><path id="darc" d="M20 110 A80 80 0 0 1 180 110" stroke="url(#dg)" stroke-width="22" fill="none" stroke-dasharray="251" stroke-dashoffset="251"/><defs><linearGradient id="dg"><stop offset="0" stop-color="#7cc4f2"/><stop offset=".5" stop-color="#5cc7b0"/><stop offset="1" stop-color="#e8564a"/></linearGradient></defs><line id="dneedle" x1="100" y1="110" x2="100" y2="40" stroke="#3b2c5a" stroke-width="6" stroke-linecap="round"/><circle cx="100" cy="110" r="10" fill="#3b2c5a"/></svg></div>
      <div class="dsteps">${lv.map((x, i) => `<button class="dstep" data-i="${i}"><b>${x[1]}</b><small>${x[2]}</small></button>`).join('')}</div>
      <button class="mic" aria-label="Start the microphone"><svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/></svg></button>
      <p class="small" id="dhint">Tap the microphone, or tap each level to try it.</p><div class="row" hidden>${nextBtn(k)}</div></div>`, 'clear');
    $('.x', el).onclick = () => resume(k); wireGo(el, k); clip('dial_go');
    const set = v => { const a = Math.min(1, v); $('#darc', el).style.strokeDashoffset = 251 * (1 - a); $('#dneedle', el).setAttribute('transform', `rotate(${-90 + a * 180} 100 110)`) };
    const mark = i => { const b = $$('.dstep', el)[i]; if (b.classList.contains('ok')) return; b.classList.add('ok'); celebrate(b, 14); clip('dial_' + lv[i][0]); if ($$('.dstep.ok', el).length === 3) { stopMic(); $('.row', el).hidden = false; mission('dial'); earn('dial'); setTimeout(() => clip('dial_done'), 1600) } };
    $$('.dstep', el).forEach(b => b.onclick = () => { const i = +b.dataset.i; set((i + 1) / 3); mark(i) });
    $('.mic', el).onclick = async () => {
      if (micStream) return;
      try { micStream = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: true, noiseSuppression: false}}); } catch (e) { $('#dhint', el).textContent = 'The microphone is off. Tap each level instead!'; return }
      const c = ac(), an = c.createAnalyser(); an.fftSize = 1024; c.createMediaStreamSource(micStream).connect(an); const buf = new Float32Array(1024); $('.mic', el).classList.add('live'); $('#dhint', el).textContent = 'Say “STOP!” softly first…';
      let hold = 0, sm = 0;
      const step = () => { if (!micStream) return; an.getFloatTimeDomainData(buf); let q = 0; for (const v of buf) q += v * v; const rms = Math.sqrt(q / buf.length); sm = sm * .8 + rms * .2; set(sm / .2);
        const want = lv[n][3], next = n < 2 ? lv[n + 1][3] : 9;
        if (sm > want && sm < next * 1.15) hold++; else hold = Math.max(0, hold - 1);
        if (hold > 10) { mark(n); hold = 0; n++; if (n < 3) $('#dhint', el).textContent = n === 1 ? 'Now say it in your STRONG voice!' : 'Now your LOUD emergency voice!'; else { $('#dhint', el).textContent = 'You can use all three! 🎉'; return } }
        micRaf = requestAnimationFrame(step) };
      step();
    };
  }
  /* Surprise or secret? sort the cards */
  function sorter(k) {
    const C = [['A present for Mumma’s birthday', 'sur'], ['“Don’t tell anyone I touched you.”', 'sec'], ['A surprise party for Papa', 'sur'], ['“Here’s chocolate. It’s our little secret.”', 'sec'], ['Hiding Dadi’s gift till Sunday', 'sur'], ['“Don’t tell Mumma we were alone.”', 'sec']];
    let n = 0;
    const el = sheet(`<div class="card sort"><button class="x" aria-label="Close">✕</button><h2>Surprise or Secret?</h2><p class="small">Will everyone find out soon? If not, TELL!</p>
      <div class="scard"></div><div class="bins"><button class="bin sur" data-b="sur"><span class="em">🎁</span><b>Surprise</b><small>Everyone finds out soon. SAFE!</small></button><button class="bin sec" data-b="sec"><span class="em">🤐</span><b>Secret</b><small>Never okay. TELL a grown-up!</small></button></div>
      <p class="fb" aria-live="polite"></p><div class="row" hidden>${nextBtn(k)}</div></div>`, 'clear');
    $('.x', el).onclick = () => resume(k); wireGo(el, k); clip('sort_go');
    const show_ = () => { const c = $('.scard', el); c.textContent = C[n][0]; c.classList.remove('in'); void c.offsetWidth; c.classList.add('in') };
    $$('.bin', el).forEach(b => b.onclick = () => {
      if (n >= C.length) return; const ok = b.dataset.b === C[n][1];
      if (ok) { sfx('chime'); bump(b, 'pop'); celebrate(b, 12); $('.fb', el).className = 'fb good'; $('.fb', el).textContent = C[n][1] === 'sur' ? '🎁 A surprise: fun, and everyone finds out!' : '🤐 A bad secret. Always TELL a trusted grown-up!'; clip(C[n][1] === 'sur' ? 'sort_sur' : 'sort_sec'); n++;
        if (n < C.length) setTimeout(show_, 1200); else { $('.scard', el).textContent = 'You can tell the difference! 🌟'; $('.row', el).hidden = false; earn('sort'); celebrate(el, 50) } }
      else { sfx('boing'); bump(b, 'giggle'); $('.fb', el).className = 'fb hmm'; $('.fb', el).textContent = 'Hmm… will everyone find out soon?'; clip('sort_again') }
    });
    show_();
  }
  /* My Helping Hand: five trusted grown-ups, one per finger (saved to her profile) */
  function helpingHand(k) {
    const PEOPLE = ['Mumma', 'Papa', 'Dadi', 'Dada', 'Nani', 'Nana', 'Didi', 'Bhaiya', 'My teacher', 'Aunty', 'Uncle', 'School nurse', 'Coach', 'Gigi Didi'];
    const H = S.hand.slice(0, 5); let f = H.length < 5 ? H.length : 0;
    const el = sheet(`<div class="card hand"><button class="x" aria-label="Close">✕</button><h2>My Helping Hand</h2><p class="small">Every finger is a grown-up you trust. Tap a finger, then a name.</p>
      <div class="handw"><svg viewBox="0 0 260 260" id="hsvg"></svg></div><div class="ppl">${PEOPLE.map(p => `<button class="pp2">${p}</button>`).join('')}<button class="pp2 own" id="own">✏️ Type a name</button></div>
      <div class="row">${nextBtn(k, 'My hand is ready!')}</div></div>`, 'clear');
    $('.x', el).onclick = () => resume(k); clip('hand_go');
    const F = [[46, 128, -38], [86, 62, -14], [130, 44, 0], [174, 60, 14], [214, 104, 32]], COL = ['#e8564a', '#3b9be0', '#d99a00', '#2fa58a', '#8f73e8'];
    const draw = () => { $('#hsvg', el).innerHTML = `<path d="M70 250 C40 200 30 170 36 140 L58 116 C66 110 74 116 76 126 L80 150 L84 70 C86 56 104 56 106 70 L110 130 L118 48 C120 34 140 34 142 48 L146 128 L156 66 C158 52 178 54 178 68 L176 140 L196 110 C204 98 222 104 218 120 L196 190 C186 226 170 250 150 250 Z" fill="#fff6ee" stroke="#2fa58a" stroke-width="5" stroke-linejoin="round"/>`
      + F.map(([x, y], i) => `<g class="fg${i === f ? ' on' : ''}" data-f="${i}"><circle cx="${x}" cy="${y}" r="17" fill="${H[i] ? COL[i] : '#fff'}" stroke="${COL[i]}" stroke-width="4"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="17" fill="${H[i] ? '#fff' : COL[i]}">${i + 1}</text>${H[i] ? `<text x="${x}" y="${y - 24}" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="13" fill="${COL[i]}">${H[i]}</text>` : ''}</g>`).join('');
      $$('.fg', el).forEach(g => g.onclick = () => { f = +g.dataset.f; sfx('tap'); draw() }) };
    const put = name => { H[f] = name; S.hand = H.slice(); save(); sfx('chime'); clip('hand_ok'); const nx = [0, 1, 2, 3, 4].find(i => !H[i]); f = nx ?? f; draw(); if (H.filter(Boolean).length === 5) { earn('hand'); celebrate($('#hsvg', el), 50) } };
    $$('.pp2:not(.own)', el).forEach(b => b.onclick = () => put(b.textContent));
    $('#own', el).onclick = async () => { const v = await askText('A grown-up you trust (for a grown-up to type):'); if (v) put(v.slice(0, 14)) };
    wireGo(el, k); draw();
  }
  /* Family Promise Heart: tick each promise together, then sign (saved to the profile) */
  function promiseHeart(k) {
    const G = ['We LISTEN whenever you talk.', 'We BELIEVE you, always.', 'No forced hugs or kisses!', 'Only surprises. Never secrets!'], K = ['I’ll listen to my wobbly tummy.', 'I’ll use my Big Voice when I need to.', 'I’ll always TELL a trusted grown-up!'];
    const P = S.promise; const li = (arr, pre) => arr.map((t, i) => `<button class="pr${P[pre + i] ? ' on' : ''}" data-p="${pre + i}"><i></i>${t}</button>`).join('');
    const el = sheet(`<div class="card heart"><button class="x" aria-label="Close">✕</button><h2>Our Family Promise Heart</h2><p class="small">Read each promise together and tap it to make it count.</p>
      <div class="hcols"><div><h3>Grown-ups promise</h3>${li(G, 'g')}</div><div><h3>${S.name ? S.name + '’s' : 'My'} promise</h3>${li(K, 'k')}</div></div>
      <div class="row" hidden id="hdone"><button class="bigbtn coral" id="sign">We promise! <span class="em">💖</span></button></div><div class="row" hidden id="hgo">${nextBtn(k)}</div></div>`, 'clear');
    $('.x', el).onclick = () => resume(k); wireGo(el, k); clip('promise_go');
    const chk = () => { $('#hdone', el).hidden = !($$('.pr.on', el).length === 7) || P.signed };
    $$('.pr', el).forEach(b => b.onclick = () => { b.classList.toggle('on'); P[b.dataset.p] = b.classList.contains('on'); save(); sfx(b.classList.contains('on') ? 'chime' : 'tap'); chk() });
    $('#sign', el).onclick = () => { P.signed = new Date().toISOString(); save(); earn('promise'); celebrate($('#sign', el), 80); $('#hdone', el).hidden = true; $('#hgo', el).hidden = false; for (let i = 0; i < 12; i++) setTimeout(() => { const r = el.getBoundingClientRect(); emit('heart', r.left + Math.random() * r.width, r.bottom - 20, 2, {angle: -Math.PI / 2, speed: 3, size: 10, life: 80, g: -.02, col: '#ff6f9c', spread: 2}) }, i * 120); clip('promise_done') };
    if (P.signed) $('#hgo', el).hidden = false; chk();
  }
  /* level complete: a gold star flies onto the Bubble Map */
  function levelStar(L, k) {
    const fresh = !S.stars[L]; S.stars[L] = new Date().toISOString(); save(); earn('l' + L);
    const B = BADGE[L];
    const el = sheet(`<div class="card lvl"><div class="bigstar">⭐</div><h2>${L < 5 ? `Level ${L} complete!` : 'Book complete!'}</h2><p>${S.name ? `Well done, ${S.name}! ` : ''}You earned the <b>${B[1]}</b> badge.</p>
      <div class="badge" style="background:${B[2]}"><span>${B[0]}</span></div><div class="mapmini">${[1, 2, 3, 4, 5].map(i => `<b class="${S.stars[i] ? 'on' : ''}">${i < 5 ? i : '♥'}</b>`).join('<i></i>')}</div>
      <div class="row">${nextBtn(k, 'Keep going')}</div></div>`, 'clear');
    wireGo(el, k); celebrate($('.bigstar', el), 90); clip('star_' + L); updateHUD();
  }

  /* say-it-loud with the microphone: only the loudness is measured on the device, nothing is recorded */
  let micStream = null, micRaf = 0;
  function stopMic() { cancelAnimationFrame(micRaf); if (micStream) micStream.getTracks().forEach(t => t.stop()); micStream = null }
  function sayIt(s, k) {
    const word = s.word || 'BLOOP!';
    const el = sheet(`<div class="card"><button class="x" aria-label="Close">✕</button>
      <p class="small">Your turn!</p>
      <div class="sayring"><div class="lvl"></div><b>${word}</b></div>
      <button class="mic" aria-label="Tap and say it"><svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/></svg></button>
      <p class="small" id="sayhint">Tap the microphone, then say it nice and loud!</p>
      <button class="link" id="tapinst">No microphone? Tap the bubble 3 times</button></div>`, 'clear');
    const lvl = $('.lvl', el), mic = $('.mic', el); let taps = 0, done = false;
    const win = () => { if (done) return; done = true; stopMic(); lvl.style.setProperty('--s', 1.15); sfx('pop'); sfx('yay');
      const r = $('.sayring', el).getBoundingClientRect(); emit('confetti', r.left + r.width / 2, r.top + r.height / 2, 60, {speed: 7, size: 11, life: 90}); emit('bubble', r.left + r.width / 2, r.top + r.height / 2, 14, {speed: 4, size: 14, life: 80, g: -.02});
      S.said = (S.said || 0) + 1; save(); earn('bloop'); if (S.said >= 8) earn('voice8'); if (s.id === 'e3') mission('bigvoice');
      clip(['say_yay', 'say_yay2', 'say_yay3'][S.said % 3]).then(() => setTimeout(() => resume(k), 300)); };
    $('.x', el).onclick = () => resume(k);
    $('.sayring', el).onclick = () => { taps++; sfx('bloop'); lvl.style.setProperty('--s', .7 + taps * .15); if (taps >= 3) win() };
    $('#tapinst', el).onclick = () => clip('say_tap');
    mic.onclick = async () => {
      if (micStream) return; sfx('tap');
      try {
        micStream = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: true, noiseSuppression: false}});
        const c = ac(), src = c.createMediaStreamSource(micStream), an = c.createAnalyser(); an.fftSize = 1024; src.connect(an);
        const buf = new Float32Array(an.fftSize); mic.classList.add('live'); $('#sayhint').textContent = 'Say it now!';
        let base = 0, n = 0, loud = 0;
        const t0 = performance.now();
        const step = () => {
          an.getFloatTimeDomainData(buf); let sum = 0; for (const v of buf) sum += v * v; const rms = Math.sqrt(sum / buf.length);
          if (performance.now() - t0 < 400) { base = (base * n + rms) / ++n } // room noise
          const lv = Math.min(1, Math.max(0, (rms - base) * 9)); lvl.style.setProperty('--s', (.7 + lv * .5).toFixed(3));
          if (rms > Math.max(.06, base * 3.2)) loud++; else loud = Math.max(0, loud - 1);
          if (loud > 8) return win();
          if (performance.now() - t0 > 12000) { stopMic(); mic.classList.remove('live'); $('#sayhint').textContent = 'Try again, or tap the bubble 3 times!'; return }
          micRaf = requestAnimationFrame(step);
        };
        step();
      } catch (e) { $('#sayhint').textContent = 'The microphone is off. Tap the bubble 3 times instead!'; clip('say_tap') }
    };
    clip('say_go');
  }

  /* spot game */
  function spotBar() {
    const p = PAGES[cur]; const f = S.spot[p.id] ||= {};
    const bar = document.createElement('div'), r = p.spotbar || [.19, .87, .83, .935]; bar.className = 'spotbar'; bar.style.cssText = `left:${r[0] * 100}%;top:${r[1] * 100}%;${p.spotbar ? 'width:auto;padding:0 1.4cqw' : `width:${(r[2] - r[0]) * 100}%`};height:${(r[3] - r[1]) * 100}%;transform:none;bottom:auto`;
    bar.innerHTML = `<em>Can you spot…</em>` + p.spot.map(s => `<span data-sl="${s.id}" class="${f[s.id] ? 'ok' : ''}">${s.label}</span>`).join('');
    $('.cam', pageEl).appendChild(bar);
    $('#spotfix')?.remove(); const fb = bar.cloneNode(true); fb.className = 'spotbar fixed'; fb.id = 'spotfix'; fb.style.cssText = ''; app.appendChild(fb);
  }
  const spotDone = () => { const p = PAGES[cur], f = S.spot[p.id] || {}; return p.spot.every(s => f[s.id]) };
  function found(id, el) {
    const p = PAGES[cur], f = S.spot[p.id] ||= {}; if (f[id]) return; f[id] = 1; save();
    el.classList.add('found'); $$(`[data-sl="${id}"]`).forEach(l => l.classList.add('ok'));
    const r = el.getBoundingClientRect(); emit('star', r.left + r.width / 2, r.top + r.height / 2, 16, {size: 8, life: 55, g: 0, speed: 3, col: '#ffc93c'}); sfx('sparkle');
    const sp = p.spot.find(s => s.id === id);
    clip(sp.clip).then(() => {
      if (spotDone()) { sfx('yay'); const c = toScreen(.5, .5); emit('confetti', c[0], c[1], 50, {speed: 6, size: 10, life: 90}); earn('spotter'); clip('spot_all').then(() => { if (S.mode === 'me') setTimeout(() => { if (!playing) show(cur + 1) }, 1200); else $('#bNext').classList.add('nudge') }) }
    });
  }

  function foundChup(el) {
    const p = PAGES[cur]; if (S.chup[p.id]) { sfx('snore'); bump(el, 'giggle'); return }
    S.chup[p.id] = 1; save(); el.classList.add('found'); el.classList.remove('hint'); bump(el, 'pop'); sfx('pop'); celebrate(el, 20);
    const n = Object.keys(S.chup).length, all = PAGES.filter(q => q.chup).length;
    gbar(`<span>☁️ You found Chupchap! <b>${n}/${all}</b></span>`); setTimeout(() => $('#gbar')?.remove(), 2600);
    if (n >= all) earn('chupall'); if (p.id === 42) mission('hush');
    clip(['chup_1', 'chup_2', 'chup_3'][n % 3]).then(() => { if (typeof pendingAct === 'number') { const k = pendingAct; pendingAct = null; resume(k) } });
  }
  function foundFF(el) {
    const p = PAGES[cur]; S.ff[p.id] = 1; save(); const r = el.getBoundingClientRect(); emit('star', r.left + r.width / 2, r.top + r.height / 2, 24, {size: 7, speed: 4, life: 60, g: 0, col: '#ffe066'}); sfx('chime'); el.classList.add('got'); setTimeout(() => el.remove(), 900);
    const n = Object.keys(S.ff).length; gbar(`<span>✨ A hidden firefly! Jugnu's glow <b>${n}/5</b></span>`); setTimeout(() => $('#gbar')?.remove(), 2800); if (n >= 5) earn('ffall'); clip('ff_found');
  }

  /* ---------------- buddy: the reader's own bubble friend ---------------- */
  const COLORS = {rainbow: ['#ffd6f0', '#c9e7ff', '#fff3c4'], pink: ['#ffd1e6', '#ff9cc6', '#ffe3f1'], lilac: ['#e5d9ff', '#b7a1f5', '#f3edff'], aqua: ['#d2f2ff', '#8fd3f7', '#e9f9ff'], mint: ['#d4f7ea', '#7fdcc0', '#ecfff7'], sunny: ['#fff1c2', '#ffd36b', '#fff9e3']};
  const FACES = ['happy', 'giggle', 'wow', 'wink', 'sleepy', 'love'];
  const ACCS = ['star', 'bow', 'crown', 'flower', 'heart', 'swirl'];
  const NAMES = ['Bloopy', 'Sparkle', 'Giggles', 'Rainbow', 'Twinkle', 'Puff'];
  function bubbleSVG(o = {}, id = 'b' + Math.random().toString(36).slice(2, 7)) {
    const c = COLORS[o.color || 'rainbow'], f = o.face || 'happy', acc = o.acc;
    const eye = (x) => f === 'sleepy' ? `<path d="M${x - 9} 104 q9 7 18 0" stroke="#3b2c5a" stroke-width="4" fill="none" stroke-linecap="round"/>`
      : f === 'love' ? `<text x="${x}" y="112" font-size="24" text-anchor="middle" fill="#f0517f">♥</text>`
      : f === 'wink' && x > 100 ? `<path d="M${x - 9} 102 q9 -7 18 0" stroke="#3b2c5a" stroke-width="4" fill="none" stroke-linecap="round"/>`
      : `<ellipse cx="${x}" cy="102" rx="${f === 'wow' ? 10 : 9}" ry="${f === 'wow' ? 12 : 11}" fill="#2d2246"/><circle cx="${x + 3}" cy="97" r="3.6" fill="#fff"/><circle cx="${x - 3}" cy="107" r="1.6" fill="#fff"/>`;
    const mouth = {happy: '<path d="M88 124 q12 12 24 0" stroke="#3b2c5a" stroke-width="4" fill="none" stroke-linecap="round"/>', giggle: '<path d="M86 121 q14 20 28 0 z" fill="#3b2c5a"/><path d="M93 128 q7 6 14 0" fill="#ff8fab"/>', wow: '<ellipse cx="100" cy="127" rx="7" ry="9" fill="#3b2c5a"/>', wink: '<path d="M88 124 q12 12 24 0" stroke="#3b2c5a" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M106 127 q3 7 8 2" fill="#ff8fab"/>', sleepy: '<path d="M92 126 q8 5 16 0" stroke="#3b2c5a" stroke-width="4" fill="none" stroke-linecap="round"/>', love: '<path d="M88 122 q12 14 24 0" stroke="#3b2c5a" stroke-width="4" fill="none" stroke-linecap="round"/>'}[f];
    const A = {star: '<path transform="translate(138 38) rotate(14)" d="M0 -18 L5 -6 L18 -6 L8 2 L12 15 L0 7 L-12 15 L-8 2 L-18 -6 L-5 -6 Z" fill="#ffc93c" stroke="#e0a21a" stroke-width="2"/>', bow: '<g transform="translate(100 34)"><path d="M0 0 L-26 -14 L-26 14 Z M0 0 L26 -14 L26 14 Z" fill="#ff7aa8"/><circle r="7" fill="#f0517f"/></g>', crown: '<path d="M72 44 L78 18 L92 34 L100 12 L108 34 L122 18 L128 44 Z" fill="#ffd34d" stroke="#e0a21a" stroke-width="2"/><circle cx="100" cy="30" r="4" fill="#ff7aa8"/>', flower: '<g transform="translate(140 42)">' + [0, 72, 144, 216, 288].map(r => `<ellipse rx="8" ry="13" transform="rotate(${r}) translate(0 -11)" fill="#ffb3d1"/>`).join('') + '<circle r="7" fill="#ffd34d"/></g>', heart: '<path d="M100 40 C100 20 72 20 76 36 C79 46 100 56 100 56 C100 56 121 46 124 36 C128 20 100 20 100 40 Z" fill="#ff6f9c" transform="translate(0 -18)"/>', swirl: '<path d="M100 40 c0 -16 22 -18 22 -4 c0 10 -14 10 -14 2 c0 -5 7 -5 7 -1" stroke="#c7b4f5" stroke-width="7" fill="none" stroke-linecap="round" transform="translate(-4 -10)"/>'}[acc] || '';
    return `<svg viewBox="0 0 200 225" aria-hidden="true"><defs><radialGradient id="${id}g" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${c[2]}"/><stop offset=".75" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></radialGradient>
      <linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd6f0" stop-opacity=".0"/><stop offset=".5" stop-color="#c9e7ff" stop-opacity=".55"/><stop offset="1" stop-color="#d9ffe9" stop-opacity=".0"/></linearGradient></defs>
      <ellipse cx="100" cy="214" rx="46" ry="7" fill="#6a4fb3" opacity=".12"/>
      <circle cx="100" cy="115" r="82" fill="url(#${id}g)"/><circle cx="100" cy="115" r="82" fill="url(#${id}s)"/><circle cx="100" cy="115" r="81" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="3"/>
      <ellipse cx="66" cy="72" rx="20" ry="11" transform="rotate(-35 66 72)" fill="#fff" opacity=".85"/><circle cx="148" cy="150" r="6" fill="#fff" opacity=".6"/>
      ${eye(80)}${eye(120)}<ellipse cx="66" cy="122" rx="11" ry="6" fill="#ff8fab" opacity=".55"/><ellipse cx="134" cy="122" rx="11" ry="6" fill="#ff8fab" opacity=".55"/>${mouth}${A}</svg>`;
  }
  function showBuddy() { const b = $('#buddy'); if (!S.buddy) { b.hidden = true; return } b.hidden = false; b.innerHTML = bubbleSVG(S.buddy, 'bud'); b.setAttribute('aria-label', `My bubble friend, ${S.buddy.name}`) }
  $('#buddy').onclick = () => { const b = $('#buddy'); bump(b, 'bounce'); sfx('giggle'); const r = b.getBoundingClientRect(); emit('heart', r.left + r.width / 2, r.top + 10, 5, {angle: -Math.PI / 2, speed: 2, size: 8, life: 50, g: -.02, col: '#ff6f9c', spread: 2}); clip('n_' + (S.buddy.name || '').toLowerCase()).then(() => {}) };

  /* make my bubble */
  function openMaker() {
    stopNarr(); camTo(null);
    const o = Object.assign({color: 'rainbow', face: 'happy', acc: 'star', name: 'Bloopy'}, S.buddy || {});
    let step = 0;
    const el = sheet(`<div class="card maker"><button class="x" aria-label="Close">✕</button><h2>Make your bubble friend</h2><div class="mk-steps">${'<b></b>'.repeat(5)}</div><div class="mk-stage"></div><div class="mk-body"></div></div>`);
    $('.x', el).onclick = closeAct;
    const prev = () => { $('.mk-stage', el).innerHTML = bubbleSVG(o, 'mk'); const s = $('.mk-stage svg', el); s.style.transform = 'scale(1.08)'; setTimeout(() => s.style.transform = '', 160) };
    const react = () => { sfx('bloop'); if (Math.random() < .6) clip(['wow', 'pretty', 'love'][Math.floor(Math.random() * 3)]) };
    const tiles = (arr, key, render) => `<div class="tiles">${arr.map(v => `<button class="tile${o[key] === v ? ' sel' : ''}" data-v="${v}" aria-label="${v}">${render(v)}</button>`).join('')}</div>`;
    const go = n => {
      step = n; $$('.mk-steps b', el).forEach((b, k) => b.classList.toggle('on', k <= n)); prev();
      const body = $('.mk-body', el);
      const next = `<div class="row"><button class="bigbtn" id="mkNext">Next <span class="em">➜</span></button></div>`;
      if (n === 0) { body.innerHTML = tiles(Object.keys(COLORS), 'color', v => bubbleSVG({color: v, face: 'happy'}, 't' + v)) + next; clip('mk_color') }
      if (n === 1) { body.innerHTML = tiles(FACES, 'face', v => bubbleSVG({color: o.color, face: v}, 'f' + v)) + next; clip('mk_face') }
      if (n === 2) { body.innerHTML = tiles(ACCS, 'acc', v => bubbleSVG({color: o.color, face: o.face, acc: v}, 'a' + v)) + next; clip('mk_sparkle') }
      if (n === 3) { body.innerHTML = `<div class="tiles">${NAMES.map(v => `<button class="tile name${o.name === v ? ' sel' : ''}" data-v="${v}">${v}</button>`).join('')}</div><p class="small">Grown-up: <button class="link" id="mkType">type a name</button></p>` + next; clip('mk_name') }
      if (n === 4) { body.innerHTML = `<p>Press and hold to blow!</p><button class="hold" id="mkHold">Hold</button>`; $('.mk-stage svg', el).style.transform = 'scale(.25)'; clip('mk_blow'); blow() }
      $$('.tile', body).forEach(t => t.onclick = () => {
        const key = ['color', 'face', 'acc', 'name'][n]; o[key] = t.dataset.v; $$('.tile', body).forEach(x => x.classList.toggle('sel', x === t)); prev();
        if (key === 'name') { sfx('bloop'); clip('n_' + t.dataset.v.toLowerCase()) } else react();
      });
      const nx = $('#mkNext', el); if (nx) nx.onclick = () => { sfx('tap'); go(n + 1) };
      const ty = $('#mkType', el); if (ty) ty.onclick = async () => { const v = await askText('Bubble friend\'s name (for the grown-up to type):'); if (v) { o.name = v.trim().slice(0, 14); $$('.tile', body).forEach(x => x.classList.remove('sel')); sfx('bloop') } };
    };
    function blow() {
      const btn = $('#mkHold', el), svg = $('.mk-stage svg', el); let s = .25, holding = false, t = 0, full = false;
      const grow = () => { if (!holding || full) return; s = Math.min(1.15, s + .012); svg.style.transition = 'none'; svg.style.transform = `scale(${s}) rotate(${Math.sin(t++ / 4) * 3}deg)`; if (t % 9 === 0) sfx('hum');
        if (s >= 1.15) { full = true; btn.textContent = 'Let go!'; clip('mk_letgo'); sfx('chime') } requestAnimationFrame(grow) };
      const down = e => { e.preventDefault(); holding = true; btn.classList.add('down'); grow() };
      const up = () => { holding = false; btn.classList.remove('down'); if (full) finish() };
      btn.addEventListener('pointerdown', down); btn.addEventListener('pointerup', up); btn.addEventListener('pointerleave', up); btn.addEventListener('pointercancel', up);
    }
    function finish() {
      const svg = $('.mk-stage svg', el), r = svg.getBoundingClientRect();
      sfx('pop'); sfx('yay'); emit('confetti', r.left + r.width / 2, r.top + r.height / 2, 80, {speed: 8, size: 11, life: 100}); emit('bubble', r.left + r.width / 2, r.top + r.height / 2, 16, {speed: 4, size: 16, life: 90, g: -.02});
      S.buddy = {color: o.color, face: o.face, acc: o.acc, name: o.name}; save();
      svg.style.transition = 'transform 1.2s cubic-bezier(.5,-.4,.5,1)'; svg.style.transform = 'translate(-40vw,40vh) scale(.3)';
      setTimeout(() => { showBuddy(); bump($('#buddy'), 'bounce'); clip('mk_done').then(() => { earn('maker', true) }) }, 1000);
    }
    go(0);
  }

  /* ---------------- stickers ---------------- */
  const BADGE = {1: ['🫧', 'Bubble Power', '#d6ecff'], 2: ['🚪', 'Door Detective', '#e8f6ee'], 3: ['🎤', 'Voice Power', '#efe6fb'], 4: ['🐘', 'Elephant Voice', '#e6f3fb'], 5: ['💖', 'Family Bubble', '#ffe3ec']};
  const STICKERS = [
    {id: 'l1', t: 'Bubble Power', ic: '🫧', bg: '#d6ecff', lvl: 1}, {id: 'l2', t: 'Door Detective', ic: '🚪', bg: '#e8f6ee', lvl: 1}, {id: 'l3', t: 'Voice Power', ic: '🎤', bg: '#efe6fb', lvl: 1}, {id: 'l4', t: 'Elephant Voice', ic: '🐘', bg: '#e6f3fb', lvl: 1}, {id: 'l5', t: 'Family Bubble', ic: '💖', bg: '#ffe3ec', lvl: 1},
    {id: 'name', t: 'My Book', ic: '📖', bg: '#fff3c4'}, {id: 'spotter', t: 'Super Spotter', ic: '🔎', bg: '#ffe9a8'}, {id: 'bloop', t: 'Big Voice', ic: '📣', bg: '#ffe0d6'}, {id: 'body', t: 'Body Names', ic: '🎵', bg: '#d4f7ea'},
    {id: 'rule', t: 'Bubble Rule', ic: '✋', bg: '#ffd6e8'}, {id: 'hello', t: 'My Hello', ic: '👋', bg: '#fff1c2'}, {id: 'doors', t: 'Three Doors', ic: '🟢', bg: '#e8f6ee'}, {id: 'detective', t: 'Case Closed', ic: '🔍', bg: '#e6f3fb'},
    {id: 'dial', t: 'Voice Dial', ic: '🎚️', bg: '#efe6fb'}, {id: 'thanks', t: 'Kind & Brave', ic: '🙏', bg: '#ffe9a8'}, {id: 'elephant', t: 'PAWOO!', ic: '🐘', bg: '#d6ecff'}, {id: 'sort', t: 'No Secrets', ic: '🎁', bg: '#ffe3ec'},
    {id: 'flags', t: 'Flag Spotter', ic: '🚩', bg: '#ffe0d6'}, {id: 'dance', t: 'Bubble Dance', ic: '💃', bg: '#ffd6e8'}, {id: 'hand', t: 'Helping Hand', ic: '🖐️', bg: '#d4f7ea'}, {id: 'promise', t: 'Promise Heart', ic: '💗', bg: '#ffe3ec'},
    {id: 'chupall', t: 'Chupchap Catcher', ic: '☁️', bg: '#eef1fb'}, {id: 'ffall', t: 'Full Glow', ic: '✨', bg: '#fff3c4'}, {id: 'voice8', t: 'Loud & Proud', ic: '🎤', bg: '#ffe9a8'}, {id: 'maker', t: 'Bubble Maker', ic: '🎨', bg: '#ffd6e8'}];
  const stickerSVG = s => `<span class="stk" style="background:${s.bg}"><span>${s.ic}</span></span>`;
  function earn(id, show) {
    const fresh = !S.stickers[id]; S.stickers[id] = new Date().toISOString(); save(); updateStickN();
    if (fresh && show) setTimeout(() => openStickers(id), 300);
    else if (fresh) { const b = $('#bStick'); bump(b, 'bounce'); sfx('chime') }
  }
  function updateStickN() { const n = Object.keys(S.stickers).length; $('#stickN').textContent = n || '' }
  function openStickers(fresh) {
    pauseNarr();
    const el = sheet(`<div class="card sbook"><button class="x" aria-label="Close">✕</button><h2>My Sticker Book</h2><p>${Object.keys(S.stickers).length} stickers collected</p>
      <div class="sgrid">${STICKERS.map(s => `<div class="cell"><div class="st${S.stickers[s.id] ? '' : ' locked'}${s.id === fresh ? ' new' : ''}" data-st="${s.id}">${stickerSVG(s)}<small>${S.stickers[s.id] ? s.t : s.lvl ? s.t : '?'}</small></div></div>`).join('')}</div>
      ${fresh ? `<div class="row"><button class="bigbtn coral" id="toMap">See my Bubble Map <span class="em">🗺️</span></button></div>` : ''}</div>`);
    $('.x', el).onclick = closeAct;
    if (fresh) { sfx('yay'); clip('sticker'); const st = $(`[data-st="${fresh}"]`, el).getBoundingClientRect(); setTimeout(() => emit('star', st.left + st.width / 2, st.top + st.height / 2, 24, {size: 9, speed: 4, life: 60, g: 0, col: '#ffc93c'}), 450); $('#toMap', el).onclick = openMap }
  }

  /* ---------------- bubble map (home): every level, quick jumps, and all pages ---------------- */
  const LEVELS = [[1, 'Birthday Morning', '#e8564a', 11, 160, 290], [2, 'Doctor Day', '#3b9be0', 21, 330, 170], [3, 'The Big Wedding', '#d6336c', 31, 510, 290], [4, 'Guests to Stay', '#2fa58a', 41, 680, 170], [5, 'Family Finale', '#f06aa0', 53, 830, 300]];
  const pageIdx = id => Math.max(0, PAGES.findIndex(p => p.id === id));
  function openMap(tab) {
    pauseNarr();
    const lvlOf = p => p.level || 0;
    const el = sheet(`<div class="card map"><button class="x" aria-label="Close">✕</button><h2>${S.name ? S.name + '’s' : 'Tara’s'} Bubble Map</h2>
      <div class="tabs"><button data-t="map" class="on">🗺️ Map</button><button data-t="pages">📖 All pages</button></div>
      <div class="tab tmap"><p>${Object.keys(S.stars).length ? `${Object.keys(S.stars).length} of 5 stars ⭐` : 'Each stop is a new adventure. Tap one!'}</p>
      <svg class="mapsvg" viewBox="0 0 960 400"><path d="M160 290 C240 110 280 150 330 170 S440 350 510 290 S620 140 680 170 S790 340 830 300" fill="none" stroke="#d9c8f0" stroke-width="10" stroke-dasharray="2 18" stroke-linecap="round"/>
      ${LEVELS.map(([n, t, c, pg, x, y]) => `<g class="stop" data-pg="${pg}" transform="translate(${x} ${y})" role="button" tabindex="0" aria-label="${t}"><circle r="54" fill="${c}" stroke="#fff" stroke-width="8"/>${S.stars[n] ? '<text y="-62" text-anchor="middle" font-size="36">⭐</text>' : ''}<text y="14" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="40" fill="#fff">${n < 5 ? n : '♥'}</text><text y="88" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="21" fill="#3b2c5a">${t}</text></g>`).join('')}</svg>
      <div class="quick">${[[1, '📕 Cover'], [6, '👋 Meet the Crew'], [18, '✋ Bubble Rule'], [56, '💃 Bubble Dance'], [57, '🖐️ Helping Hand'], [10, '🔒 For grown-ups']].map(([pg, t]) => `<button data-pg="${pg}">${t}</button>`).join('')}</div>
      <div class="tally"><span>☁️ Chupchap found <b>${Object.keys(S.chup).length}/${PAGES.filter(p => p.chup).length}</b></span><span>✨ Fireflies <b>${Object.keys(S.ff).length}/5</b></span><span>🏷️ Stickers <b>${Object.keys(S.stickers).length}/${STICKERS.length}</b></span></div></div>
      <div class="tab tpages" hidden>${[0, 1, 2, 3, 4, 5].map(L => { const ps = PAGES.filter(p => lvlOf(p) === L); return ps.length ? `<h3>${L ? (L < 5 ? `Level ${L} · ${LEVELS[L - 1][1]}` : 'Family Finale') : 'Welcome'}</h3><div class="grid">${ps.map(p => `<button class="th${p.id === PAGES[cur]?.id ? ' cur' : ''}${S.seen[p.id] ? ' seen' : ''}" data-pg="${p.id}"><img loading="lazy" src="${p.thumb}" alt=""><small>${p.id > 3 ? p.id - 2 : '·'} ${p.title}</small></button>`).join('')}</div>` : '' }).join('')}</div></div>`);
    $('.x', el).onclick = closeAct;
    $$('.tabs button', el).forEach(b => b.onclick = () => { $$('.tabs button', el).forEach(x => x.classList.toggle('on', x === b)); $('.tmap', el).hidden = b.dataset.t !== 'map'; $('.tpages', el).hidden = b.dataset.t !== 'pages'; sfx('tap') });
    $$('[data-pg]', el).forEach(g => g.onclick = () => { sfx('bloop'); closeAct(); show(pageIdx(+g.dataset.pg)) });
    if (tab === 'pages') $('.tabs [data-t="pages"]', el).click(); else clip('map');
  }

  /* ---------------- grown-ups ---------------- */
  function openGate() {
    pauseNarr();
    const el = sheet(`<div class="card gate"><button class="x" aria-label="Close">✕</button><h2>For grown-ups</h2><p>Press and hold the circle for 3 seconds.</p>
      <button class="holdgate" id="gh"><svg class="ring" viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" stroke="#e6dbf6" stroke-width="8" fill="none"/><circle id="gr" cx="50" cy="50" r="44" stroke="#6a4fb3" stroke-width="8" fill="none" stroke-dasharray="276.5" stroke-dashoffset="276.5" stroke-linecap="round"/></svg>Hold</button></div>`);
    $('.x', el).onclick = closeAct; clip('gate');
    const b = $('#gh', el), ring = $('#gr', el); let t0 = 0, raf = 0;
    const step = () => { const k = Math.min(1, (performance.now() - t0) / 3000); ring.style.strokeDashoffset = 276.5 * (1 - k); if (k >= 1) return openGrown(); raf = requestAnimationFrame(step) };
    b.addEventListener('pointerdown', e => { e.preventDefault(); t0 = performance.now(); step() });
    const stop = () => { cancelAnimationFrame(raf); ring.style.strokeDashoffset = 276.5 };
    b.addEventListener('pointerup', stop); b.addEventListener('pointerleave', stop); b.addEventListener('pointercancel', stop);
  }
  function openGrown() {
    const segb = (key, opts) => `<div class="seg" data-k="${key}">${opts.map(([v, l]) => `<button data-v="${v}" class="${String(S[key]) === String(v) ? 'on' : ''}">${l}</button>`).join('')}</div>`;
    const TIPS = [
      ['Level 1 · Birthday Morning', ['“Everyone has their own bubble. Who decides who comes into yours?”', 'Sing the Top-to-Toe song at bath time, using the real names, including <i>vulva</i>. Calm, matter-of-fact names make it easier for her to tell you anything.', '“What are the three steps of the Bubble Rule?” (Say NO, go away, tell.)']],
      ['Level 2 · Doctor Day', ['“Which door is a check-up? What makes it Green?” (A grown-up stays, the nurse explains first, you can ask questions.)', 'Practise the Door Detective game with everyday touches: tickling, hugs, a push in a game.', '“If a touch feels wobbly, who could you ask?”']],
      ['Level 3 · The Big Wedding', ['Let her choose her own hello with relatives (hug, high-five, namaste, wave). Back her choice in front of others.', 'Try the Voice Dial together: soft, strong, LOUD. Which one is for “STOP!”?', '“Was Tara really happy when Mama squeezed her? How do you know?”']],
      ['Level 4 · Guests to Stay', ['Children never owe hugs or kisses for gifts, treats or compliments. A thank-you, a smile or a namaste is enough.', 'Surprises vs secrets: “Will everyone find out soon?” If not, tell.', 'Red flags: being alone, special gifts, secrets, “don’t tell”. If your child tells you: stay calm, thank her, believe her.']],
      ['Family Finale', ['Make your family’s Helping Hand: five grown-ups she trusts, at home and at school.', 'Write your own Family Promise Heart and put it where she can see it.', 'Share a story from when you were little. It shows her that telling is never trouble.']]];
    const name = S.name || 'Your reader';
    const el = sheet(`<div class="card adult"><button class="x" aria-label="Close">✕</button><h2>Grown-ups corner</h2>
      <div class="prof"><div class="pav">${S.buddy ? bubbleSVG(S.buddy, 'pv') : '⭐'}</div><div><b>${name}</b><span>${Object.keys(S.stars).length}/5 stars · ${Object.keys(S.stickers).length} stickers · ${Object.keys(S.seen).length}/${PAGES.length} pages read</span>
        <span>${S.hello ? `Favourite hello: ${S.hello}` : ''}${S.twin ? ` · Most like: ${S.twin}` : ''}</span></div></div>
      <div class="badges">${[1, 2, 3, 4, 5].map(L => `<span class="${S.stars[L] ? 'on' : ''}" title="${BADGE[L][1]}">${BADGE[L][0]}<small>${BADGE[L][1]}</small></span>`).join('')}</div>
      ${S.hand.filter(Boolean).length ? `<div class="tip">🖐️ <b>Her Helping Hand:</b> ${S.hand.filter(Boolean).join(' · ')}</div>` : ''}
      ${S.promise.signed ? `<div class="tip">💗 <b>Family Promise Heart</b> signed on ${new Date(S.promise.signed).toLocaleDateString()}</div>` : ''}
      <h3>What this book teaches</h3>
      <p>Four stories and a family finale: her body belongs to her, the real names for body parts, safe and unsafe touch, choosing her own hello, saying no (even to elders), surprises vs secrets, trusted grown-ups, and that it is never her fault.</p>
      <h3>How to read it</h3>
      <ul><li><b>Read to me:</b> the story is told like an audiobook, with a storyteller and a different voice for every character, while the camera follows each panel.</li><li><b>Read together:</b> you read aloud. She can tap any speech bubble or character to hear it, and plays the games.</li><li>One level a sitting (10–15 minutes). Stop while she is still enjoying it. The ⏸ Pause points are the heart of the book: let her answer in her own words.</li><li>On a phone, the book reads panel by panel with big captions. Turn it sideways for the full page.</li></ul>
      <h3>Talk together</h3>${TIPS.map(([t, L]) => `<details><summary>${t}</summary>${L.map(x => `<div class="tip">💬 ${x}</div>`).join('')}</details>`).join('')}
      <h3>Settings</h3><div class="sets">
        <div class="set"><span>Reading mode</span>${segb('mode', [['me', 'Read to me'], ['us', 'Read together']])}</div>
        <div class="set"><span>Story camera (zoom to each panel)</span>${segb('follow', [[true, 'On'], [false, 'Off']])}</div>
        <div class="set"><span>Narration speed</span>${segb('rate', [[.85, 'Slower'], [1, 'Normal'], [1.15, 'Faster']])}</div>
        <div class="set"><span>Sound effects</span>${segb('sfx', [[true, 'On'], [false, 'Off']])}</div>
        <div class="set"><span>Child's name</span><button class="seg" id="rename"><span style="padding:8px 14px">${S.name ? 'Change' : 'Add'}</span></button></div>
        <div class="set"><span>Start over</span><button class="seg" id="reset"><span style="padding:8px 14px">Reset progress</span></button></div></div>
      <h3>Privacy</h3><p>The microphone games only measure how loud she is, on this device, while the game is open. Nothing is recorded, saved or sent. Her name, stars, stickers, Helping Hand and Promise Heart are saved on this device only (on the Infano platform they would be saved to your family account).</p>
      <div class="help"><b>If she tells you something:</b> stay calm, believe her, and thank her for telling you. It is never her fault. Need help? Call <b>Childline 1098</b> (India, free, 24×7) or <b>112</b> in an emergency.</div></div>`);
    $('.x', el).onclick = closeAct;
    $$('.seg[data-k]', el).forEach(g => $$('button', g).forEach(b => b.onclick = () => {
      const k = g.dataset.k, raw = b.dataset.v; S[k] = raw === 'true' ? true : raw === 'false' ? false : isNaN(+raw) ? raw : +raw; save();
      $$('button', g).forEach(x => x.classList.toggle('on', x === b)); app.classList.toggle('mode-us', S.mode === 'us'); if (k === 'follow') camTo(curFocus);
    }));
    $('#rename', el).onclick = async () => { const v = await askText("Child's name:", S.name || ''); if (v !== null) { S.name = v.trim().slice(0, 18); save(); updateHUD(); openGrown() } };
    $('#reset', el).onclick = async () => { if (await askText('Reset all progress: stars, stickers, name, Helping Hand, promises and reading position?', '', true)) { localStorage.removeItem(KEY); location.reload() } };
  }

  /* in-page text box and yes/no box (the artifact frame blocks prompt() and confirm()) */
  function askText(q, val = '', yesno = false) {
    return new Promise(res => {
      const d = document.createElement('div'); d.className = 'ask';
      d.innerHTML = `<div class="card"><p class="q">${q}</p>${yesno ? '' : `<input class="gin" maxlength="18" autocomplete="off">`}<div class="row"><button class="bigbtn mint" data-ok>${yesno ? 'Yes' : 'OK'}</button><button class="bigbtn coral" data-no>Cancel</button></div></div>`;
      app.appendChild(d); const i = $('input', d); if (i) { i.value = val; setTimeout(() => i.focus(), 50); i.onkeydown = e => { if (e.key === 'Enter') $('[data-ok]', d).click() } }
      $('[data-ok]', d).onclick = () => { d.remove(); res(yesno ? true : (i.value.trim() || null)) }; $('[data-no]', d).onclick = () => { d.remove(); res(yesno ? false : null) };
    });
  }
  /* ---------------- start ---------------- */
  function openStart() {
    const el = sheet(`<div style="text-align:center"><h1 class="startttl">My Body,<br>My Bubble</h1><p class="startsub">Tara's Brave Map · an interactive story</p>
      <div class="startbub" id="tapBegin" role="button" tabindex="0" aria-label="Tap to begin"><span>Tap to begin!<small>🔊 Sound on</small></span></div></div>`, 'start');
    const begin = () => {
      ac().resume?.(); sfx('pop'); sfx('yay'); const r = $('#tapBegin', el).getBoundingClientRect();
      emit('bubble', r.left + r.width / 2, r.top + r.height / 2, 24, {speed: 6, size: 18, life: 80, g: -.01}); emit('confetti', r.left + r.width / 2, r.top + r.height / 2, 40, {speed: 7, size: 10, life: 80});
      $('#tapBegin', el).style.transform = 'scale(1.3)'; $('#tapBegin', el).style.opacity = '0'; $('#tapBegin', el).style.transition = '.35s';
      setTimeout(chooseMode, 350);
    };
    $('#tapBegin', el).onclick = begin; $('#tapBegin', el).onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') begin() };
  }
  function chooseMode() {
    const el = sheet(`<div class="card"><h2>How shall we read?</h2>
      <div class="modes"><button class="mode" data-m="me"><span class="em">🎧</span><b>Read to me</b><small>The storyteller reads. Tap anything!</small></button>
      <button class="mode" data-m="us"><span class="em">👩‍👧</span><b>Read together</b><small>A grown-up reads aloud. Tap any bubble to hear it.</small></button></div>
      ${S.at > 0 ? `<p class="small" id="cont">We'll carry on from page ${S.at + 1}. <button class="link" id="fromStart">Start from the cover</button></p>` : ''}</div>`);
    const fs = $('#fromStart', el); if (fs) fs.onclick = () => { S.at = 0; save(); $('#cont', el).textContent = 'Starting from the cover!'; sfx('tap') };
    clip('begin');
    $$('.mode', el).forEach(b => b.onclick = () => {
      S.mode = b.dataset.m; save(); app.classList.toggle('mode-us', S.mode === 'us'); sfx('bloop');
      closeAct(); clip(S.mode === 'me' ? 'mode_me' : 'mode_us').then(() => show(S.at && S.at < PAGES.length ? S.at : 0, {instant: true}));
    });
  }

  /* ---------------- input ---------------- */
  stage.addEventListener('click', e => {
    if (!pageEl) return; ac().resume?.();
    if (moved > 8) { moved = 0; return }
    const sp = e.target.closest('.spot'); if (sp) { found(sp.dataset.sp, sp); return }
    if (e.target.closest('.tg')) return;
    const ch = e.target.closest('.chup'); if (ch) { foundChup(ch); return }
    const ff = e.target.closest('.ffly'); if (ff) { foundFF(ff); return }
    const pl = e.target.closest('.plink'); if (pl) { sfx('bloop'); show(pageIdx(+pl.dataset.to)); return }
    const w = e.target.closest('.w');
    if (w) { const k = +w.dataset.s, j = +w.dataset.w, s = PAGES[cur].segs[k], ww = s.words[j]; w.classList.add('tap'); setTimeout(() => w.classList.remove('tap'), 600); playRange(ww[2] - .03, ww[3] + .08); return }
    const ar = e.target.closest('.area.tapme'); if (ar) { const k = +ar.dataset.s, s = PAGES[cur].segs[k]; const last = PAGES[cur].segs.reduce((m, x, j) => x.id === s.id ? j : m, k), sl = PAGES[cur].segs[last]; if (sl.act || sl.pause) { playRange(s.t0, s.te || s.t1, k, () => runAct(sl, last)); return } playRange(s.t0, s.te || s.t1, k); return }
    const a = e.target.closest('.actor');
    if (a) {
      const def = PAGES[cur].actors.find(x => x.id === a.dataset.a); bump(a, def.idle === 'sway' ? 'giggle' : 'bounce'); sfx(def.sfx);
      if (pendingAct && pendingAct.ids && pendingAct.ids.includes(def.id) && !pendingAct.got.has(def.id)) { const P = pendingAct; P.got.add(def.id); a.classList.remove('want'); $('#tan') && ($('#tan').textContent = `${P.got.size}/${P.ids.length}`);
        if (P.got.size === P.ids.length) { const s = PAGES[cur].segs.find(x => x.id === def.say); setTimeout(() => { $('#gbar')?.remove(); earn('doors'); celebrate(pageEl, 50); clip(P.doneClip).then(() => resume(P.k)) }, (s ? ((s.te || s.t1) - s.t0) * 1000 : 0) + 300) } }
      const r = a.getBoundingClientRect(); emit(def.sfx === 'chime' || def.sfx === 'tingle' ? 'star' : 'bubble', r.left + r.width / 2, r.top + r.height / 2, 8, {size: 8, speed: 3, life: 55, g: def.sfx === 'chime' ? 0 : -.02, col: '#ffd84a'});
      if (def.sfx === 'snore') { emit('zzz', r.left + r.width / 2, r.top, 3, {angle: -1.3, speed: 1, size: 10, life: 90, g: -.003}) }
      if (def.say) { const k = PAGES[cur].segs.findIndex(s => s.id === def.say); if (k >= 0) { const s = PAGES[cur].segs[k]; if (s.act === 'say') { pauseNarr(); sayIt(s, k) } else playRange(s.t0, s.te || s.t1, k) } }
      return;
    }
    // a tap on the page background in the spot game = "keep looking"
    if (PAGES[cur].spot.length && !spotDone()) { sfx('tap') }
  });
  $('#bPlay').onclick = () => { ac().resume?.(); if (playing) { pauseNarr(); return } const p = PAGES[cur]; const k = segIdx >= 0 && segIdx < p.segs.length - 1 ? segIdx : 0; singleEnd = null; playFrom(k) };
  $('#bNext').onclick = () => {
    if (PHONE() && pageEl && !busy) { const L = shotsOf(PAGES[cur]); if (shot < L.length - 1 && !(PAGES[cur].spot.length && shot >= 0 && L[shot].r === 'cover' && !spotDone())) { pauseNarr(); setWord(null); return goShot(shot + 1) } }
    if (cur === PAGES.length - 1) return theEnd(); show(cur + 1) };
  $('#bPrev').onclick = () => { if (PHONE() && pageEl && !busy && shot >= 0) { pauseNarr(); setWord(null); return goShot(shot - 1) } show(cur - 1) };
  $('#bMap').onclick = openMap; $('#bStick').onclick = () => openStickers(); $('#bGrown').onclick = openGate;
  // swipe to turn
  let sx = 0, sy = 0, st = 0;
  let dragging = false, ptx = 0, moved = 0;
  stage.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; st = performance.now(); dragging = panMode; ptx = CAM.tx; moved = 0 });
  stage.addEventListener('pointermove', e => { if (!dragging || !pageEl) return; moved = Math.abs(e.clientX - sx); [CAM.tx] = clampCam(CAM.s, ptx + (e.clientX - sx), CAM.ty); applyCam(true) });
  stage.addEventListener('pointerup', e => { const dx = e.clientX - sx, dy = e.clientY - sy; if (dragging) { dragging = false; return } if (performance.now() - st < 600 && Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) { if (dx < 0) $('#bNext').click(); else $('#bPrev').click() } });
  stage.addEventListener('pointercancel', () => { dragging = false });
  addEventListener('keydown', e => { if (ov.firstChild) { if (e.key === 'Escape') closeAct(); return } if (e.key === 'ArrowRight') $('#bNext').click(); if (e.key === 'ArrowLeft') $('#bPrev').click(); if (e.key === ' ') { e.preventDefault(); $('#bPlay').click() } }, {signal: ctl.signal});
  addEventListener('resize', () => { if (BOOK) layout() }, {signal: ctl.signal});
  document.addEventListener('visibilitychange', () => { if (document.hidden) pauseNarr() }, {signal: ctl.signal});

  /* ---------------- boot ---------------- */
  fetch(BASE + 'data.json').then(r => r.json()).then(d => {
    if (dead) return;
    for (const p of d.pages) for (const f of ['img', 'thumb', 'audio']) if (p[f] && !/^(https?:|\/)/.test(p[f])) p[f] = BASE + p[f];
    BOOK = d; PAGES = d.pages; app.classList.toggle('mode-us', S.mode === 'us'); updateHUD();
    sizeCanvas(); requestAnimationFrame(tick); showBuddy(); updateStickN(); setDots();
    openStart();
  });



  /* ---------------- unmount ---------------- */
  return () => {
    dead = true; ctl.abort();
    try { pauseNarr() } catch (e) {}
    try { stopMic() } catch (e) {}
    try { if (curClip) curClip.a.pause() } catch (e) {}
    for (const a of Object.values(CLIP)) { try { a.pause() } catch (e) {} }
    for (const u of Object.values(BLOB)) { try { URL.revokeObjectURL(u) } catch (e) {} }
    try { AC?.close() } catch (e) {}
    try { cancelAnimationFrame(rafId) } catch (e) {}
    root.innerHTML = '';
  };
}
