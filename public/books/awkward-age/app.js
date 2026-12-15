/* eslint-disable */
/* The Awkward Age – interactive ebook (complete book) */
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const PW = 432, PH = 648;
/* state lives in ONE object; platform.js decides where it is kept (this browser, or the reader's Infano.Care account) */
let store = window.BookBridge ? BookBridge.load() : {};
if (!window.BookBridge) try { store = JSON.parse(localStorage.getItem('awk-book') || '{}') } catch (e) {}
const save = () => { try { trackBadges() } catch (e) {} if (window.BookBridge) BookBridge.save(store); else try { localStorage.setItem('awk-book', JSON.stringify(store)) } catch (e) {} };
store.layout ??= 'auto'; store.rate ??= 1; store.fs ??= 18; store.turn ??= true; store.sfx ??= true; store.cues ??= false;
store.done ??= {}; store.read ??= {}; store.pageOf ??= {}; store.earned ??= {};

/* ---------- glossary ---------- */
const GL = {
  tiffin: ['tiffin', 'TIF-in · noun', 'A lunch box. In India it is often a round steel box with stacked tiers that clip together.'],
  lucknow: ['Lucknow', 'LUCK-now · city', 'The capital of Uttar Pradesh in northern India, known for its food, poetry and polite manners (tehzeeb).'],
  neem: ['neem', 'neem · tree', 'A big shady tree found all over India. Its shade is a favourite place to sit and talk.'],
  dimag: ['dimag', 'di-MAAG · Hindi', 'Hindi for "brain" or "mind".'],
  dadi: ['Dadi', 'DAA-dee · Hindi', 'Grandmother (your father\'s mother).'],
  chai: ['chai', 'chai · drink', 'Spiced milky tea, a daily favourite in Indian homes.'],
  samosa: ['samosa', 'suh-MO-sa · snack', 'A crispy triangle pastry filled with spiced potato and peas.'],
  didi: ['didi', 'DEE-dee · Hindi', 'Big sister, or a friendly way to call an older girl.'],
  counselor: ['counselor', 'COWN-sel-er · person', 'A trained person at school you can talk to about worries, feelings or friendships. Talking to them is private and normal.'],
  mental: ['mental health', 'MEN-tl helth', 'How you think, feel and cope. Everyone has mental health, just like everyone has physical health.'],
  yaar: ['yaar', 'yaar · Hindi slang', 'Like "dude" or "buddy": a friendly word between friends.'],
  gatekeeping: ['gatekeeping', 'slang', 'Keeping something to yourself instead of sharing. "No gatekeeping!" means "Tell us!"'],
  boundarie: ['boundaries', 'BOWN-dreez', 'Your invisible lines: what is okay and not okay for you. Healthy friends respect them.'],
  boundary: ['boundary', 'BOWN-dree', 'An invisible line about what is okay and not okay for you. Healthy friends respect it.'],
  guilttripping: ['guilt-tripping', 'GILT-trip-ing', 'Making someone feel guilty so they do what you want, instead of sharing your feelings honestly.'],
  gaslighting: ['gaslighting', 'GAS-ly-ting', 'When someone makes you doubt your own memory or feelings, e.g. "That never happened, you\'re too sensitive."'],
  manipulation: ['emotional manipulation', 'man-ip-yoo-LAY-shun', 'Using feelings like guilt or fear to control someone. It can happen even in friendships.'],
  insta: ['Insta', 'slang', 'Short for Instagram.'],
  di: ['Di', 'DEE · Hindi', 'Short for didi, big sister.'],
  mumma: ['Mumma', 'MUM-ma', 'Mum, Mom.'],
  bff: ['BFF', 'B-F-F', 'Best friend forever.']
};
const glKey = t => { const raw = t.toLowerCase().replace(/[^a-z]/g, ''); const k = raw.replace(/s$/, ''); return GL[raw] ? raw : GL[k] ? k : null };

/* ---------- sound (Web Audio, generated, no files) ---------- */
const S = {ctx: null, amb: null};
S.unlock = () => { try { S.ctx = S.ctx || new (window.AudioContext || window.webkitAudioContext)(); S.ctx.resume && S.ctx.resume() } catch (e) {} };
S.ok = () => store.sfx && S.ctx && S.ctx.state === 'running';
S.env = (g, t, a, peak, d) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d) };
S.tone = (f, d = .4, type = 'sine', vol = .06, when = 0, f2) => {
  if (!S.ok()) return; const c = S.ctx, t = c.currentTime + when, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  S.env(g, t, .01, vol, d); o.connect(g).connect(c.destination); o.start(t); o.stop(t + d + .05) };
S.noise = (d = .3, vol = .1, lp = 1200, when = 0) => {
  if (!S.ok()) return; const c = S.ctx, t = c.currentTime + when, n = c.createBufferSource(), b = c.createBuffer(1, c.sampleRate * d, c.sampleRate), x = b.getChannelData(0);
  for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1;
  n.buffer = b; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; const g = c.createGain(); S.env(g, t, .005, vol, d);
  n.connect(f).connect(g).connect(c.destination); n.start(t) };
S.bell = () => { if (!S.ok()) return; const c = S.ctx, t = c.currentTime, g = c.createGain(), am = c.createGain(), lfo = c.createOscillator(), lg = c.createGain();
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.05, t + .04); g.gain.setValueAtTime(.05, t + 1); g.gain.linearRampToValueAtTime(0, t + 1.3);
  lfo.type = 'square'; lfo.frequency.value = 24; lg.gain.value = .5; am.gain.value = .5; lfo.connect(lg).connect(am.gain);
  for (const f of [1320, 1760, 2640]) { const o = c.createOscillator(); o.frequency.value = f; o.connect(am); o.start(t); o.stop(t + 1.35) }
  am.connect(g).connect(c.destination); lfo.start(t); lfo.stop(t + 1.35) };
S.splat = () => { S.noise(.35, .18, 700); S.tone(220, .3, 'sine', .08, 0, 60) };
S.thump = () => { S.tone(70, .18, 'sine', .22); S.tone(62, .2, 'sine', .16, .22) };
S.chime = (base = 880) => [0, .09, .18].forEach((w, i) => S.tone(base * [1, 1.25, 1.5][i], .7, 'sine', .035, w));
S.pop = () => { S.noise(.08, .2, 3000); S.tone(900, .08, 'triangle', .05, 0, 300) };
S.giggle = () => [0, .12, .24, .36].forEach(w => S.tone(900 + Math.random() * 300, .09, 'triangle', .02, w, 1300));
S.whoosh = () => S.noise(.6, .05, 2400);
S.page = () => { if (!S.ok()) return; const c = S.ctx, t = c.currentTime, n = c.createBufferSource(), b = c.createBuffer(1, c.sampleRate * .45, c.sampleRate), x = b.getChannelData(0);
  for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / x.length);
  n.buffer = b; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(1800, t); f.frequency.linearRampToValueAtTime(3800, t + .4); f.Q.value = .7;
  const g = c.createGain(); g.gain.value = .09; n.connect(f).connect(g).connect(c.destination); n.start(t) };
S.ping = () => { S.tone(1320, .12, 'sine', .04); S.tone(1760, .16, 'sine', .035, .09) };
S.buzz = () => { for (let i = 0; i < 3; i++) S.tone(140, .09, 'square', .025, i * .13) };
S.stopAmb = () => { if (S.amb) { try { S.amb.stop() } catch (e) {} S.amb = null } };
S.ambient = kind => {
  S.stopAmb(); if (!kind || !S.ok()) return;
  const c = S.ctx, out = c.createGain(); out.gain.value = 0; out.connect(c.destination); out.gain.linearRampToValueAtTime(1, c.currentTime + 2);
  const nodes = [], timers = [];
  const noiseLoop = (lp, vol) => { const n = c.createBufferSource(), b = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), x = b.getChannelData(0); let l = 0;
    for (let i = 0; i < x.length; i++) { l = (l + .02 * (Math.random() * 2 - 1)) / 1.02; x[i] = l * 3.5 }
    n.buffer = b; n.loop = true; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; const g = c.createGain(); g.gain.value = vol;
    n.connect(f).connect(g).connect(out); n.start(); nodes.push(n); return g };
  const chirp = () => { const t = c.currentTime, o = c.createOscillator(), g = c.createGain(), f = 2400 + Math.random() * 1600;
    o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.5, t + .08); S.env(g, t, .01, .012, .12); o.connect(g).connect(out); o.start(t); o.stop(t + .2) };
  if (kind === 'birds') timers.push(setInterval(() => { if (Math.random() < .6) { chirp(); setTimeout(chirp, 140) } }, 1700));
  if (kind === 'crickets') timers.push(setInterval(() => { const t = c.currentTime; for (let i = 0; i < 3; i++) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = 4600; S.env(g, t + i * .07, .005, .006, .05); o.connect(g).connect(out); o.start(t + i * .07); o.stop(t + i * .07 + .08) } }, 900));
  if (kind === 'storm') { const g = noiseLoop(140, .25); timers.push(setInterval(() => { g.gain.setTargetAtTime(.25 + Math.random() * .35, c.currentTime, .8) }, 2500)) }
  if (kind === 'fan') noiseLoop(380, .12);
  if (kind === 'morning') timers.push(setInterval(() => { if (Math.random() < .35) chirp() }, 2200));
  if (kind === 'drone') { for (const [f, v] of [[432, .018], [216, .014]]) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; g.gain.value = v; o.connect(g).connect(out); o.start(); nodes.push(o) } }
  S.amb = {stop() { timers.forEach(clearInterval); out.gain.linearRampToValueAtTime(0, c.currentTime + .6); setTimeout(() => nodes.forEach(n => { try { n.stop() } catch (e) {} }), 700) }};
};

/* ---------- SVG shapes for animations ---------- */
const SH = {
  star: c => `<svg viewBox="0 0 24 24"><path fill="${c}" d="M12 0c1 7 5 11 12 12-7 1-11 5-12 12-1-7-5-11-12-12 7-1 11-5 12-12z"/></svg>`,
  heart: c => `<svg viewBox="0 0 24 24"><path fill="${c}" d="M12 21s-9-5.6-9-12a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6.4-9 12-9 12z"/></svg>`,
  note: c => `<svg viewBox="0 0 24 24"><path fill="${c}" d="M9 17.5V5l11-2v12.5a3 3 0 1 1-2-2.8V6.6l-7 1.3v9.6a3 3 0 1 1-2-2.8z"/></svg>`,
  leaf: c => `<svg viewBox="0 0 24 24"><path fill="${c}" d="M3 21C3 9 11 3 21 3c0 10-6 18-18 18z"/><path d="M4 20L17 7" stroke="#0002" stroke-width="1.2"/></svg>`,
  bubble: () => `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#bfe8ff33" stroke="#9ad3e6" stroke-width="1.2"/><path d="M7 8a6 6 0 0 1 5-3" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>`,
  drop: () => `<svg viewBox="0 0 6 16"><path d="M3 0v16" stroke="#9fb3e6" stroke-width="2" stroke-linecap="round"/></svg>`,
  butterfly: () => `<svg viewBox="0 0 40 30"><g class="wing" style="transform-origin:20px 15px;animation:flap .25s ease-in-out infinite"><path fill="#f59ac0" d="M20 15C14 2 2 2 4 12c1 5 9 6 16 3z"/><path fill="#c48be0" d="M20 15C26 2 38 2 36 12c-1 5-9 6-16 3z"/><path fill="#f7b0cf" d="M20 16c-6 2-12 6-9 11 3 3 8-4 9-11zM20 16c6 2 12 6 9 11-3 3-8-4-9-11z"/></g><path d="M20 8v15" stroke="#4b3f6b" stroke-width="2" stroke-linecap="round"/></svg>`,
  bird: () => `<svg viewBox="0 0 40 20"><path d="M2 12q9-10 18 0q9-10 18 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" style="transform-origin:20px 12px;animation:flap .5s ease-in-out infinite"/></svg>`,
  zzz: () => `<svg viewBox="0 0 30 30"><text x="4" y="24" font-family="Poppins" font-weight="700" font-size="22" fill="#8b6fc0">z</text></svg>`,
  balloon: () => `<svg viewBox="0 0 40 60"><path d="M20 2C9 2 3 11 3 20c0 11 9 19 17 21 8-2 17-10 17-21C37 11 31 2 20 2z" fill="#f06a9b"/><path d="M12 10c-3 3-4 7-3 11" stroke="#fff8" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M17 41h6l-3 4z" fill="#d94f83"/><path d="M20 45c-3 5 3 8 0 14" stroke="#c9a" fill="none"/></svg>`,
  splat: () => `<svg viewBox="0 0 120 90"><path fill="#f6c330" d="M60 6l9 18 20-10-6 21 25 2-20 14 18 16-24-3 2 22-17-15-12 18-4-22-22 9 11-19-23-7 22-10-12-18 21 6z"/><text x="60" y="54" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="20" fill="#e41e66">SPLAT!</text></svg>`,
  glow: c => `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="${c}"/></svg>`,
  chat: c => `<svg viewBox="0 0 30 26"><path fill="${c}" d="M4 2h22a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3H12l-6 5v-5H4a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3z"/><circle cx="10" cy="10.5" r="1.6" fill="#fff"/><circle cx="15" cy="10.5" r="1.6" fill="#fff"/><circle cx="20" cy="10.5" r="1.6" fill="#fff"/></svg>`,
  ping: () => `<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="13" fill="#25c06a"/><path d="M9 20l1.2-3.6A6.5 6.5 0 1 1 13 19z" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>`,
  q: c => `<svg viewBox="0 0 20 30"><text x="10" y="24" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="26" fill="${c}">?</text></svg>`,
  crown: () => `<svg viewBox="0 0 40 28"><path fill="#f6c330" d="M3 24L6 6l9 9 5-12 5 12 9-9 3 18z"/><rect x="3" y="23" width="34" height="4" rx="1.5" fill="#e5a91e"/></svg>`,
  broken: () => `<svg viewBox="0 0 24 24"><path fill="#e0463c" d="M12 21s-9-5.6-9-12a5 5 0 0 1 9-3l-2 4 3 3-2 3 3 4z"/><path fill="#f06a9b" d="M12 21s9-5.6 9-12a5 5 0 0 0-9-3l-1 4 3 3-2 3z" transform="translate(1.5 0)"/></svg>`,
  hehe: () => `<svg viewBox="0 0 60 30"><rect x="1" y="1" width="58" height="24" rx="12" fill="#fff" stroke="#f4a6bd"/><text x="30" y="18" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="12" fill="#e41e66">hehe</text></svg>`
};

/* ---------- per-page story effects (coordinates in PDF points, page 432 x 648) ---------- */
const FX = {
  9: {amb: [['sparkles', [[60, 70], [380, 520], [330, 90], [70, 610]]], ['floaters', 'heart', [[330, 120], [390, 330]], 2600, '#f06a9b']]},
  10: {sound: 'morning', amb: [['glow', 60, 40, 140, '#ffd27a55'], ['floaters', 'zzz', [[330, 70]], 1900], ['cutfloat', 'heart']],
       trig: [[/^alarm/, 'clock'], [/^balloon/, 'balloon', 395, 320], [/^burst/, 'pop', 395, 320], [/^Lucknow/, 'chime']],
       onload: ['clock']},
  11: {amb: [['floaters', 'note', [[272, 80]], 1700, '#674b9b'], ['cutfloat', 'note']],
       trig: [[/^SPLAT/, 'splat', 112, 450], [/^giggled/, 'giggle', 70, 395], [/^stressed/, 'chime']]},
  12: {sound: 'storm', amb: [['flash', 10, 130, 190, 120], ['rain', 25, 205, 170], ['fog']],
       trig: [[/^beat/, 'beat'], [/^looping/, 'whoosh']]},
  13: {sound: 'birds', amb: [['leaves', '#7fb36a', [300, 432], 2600]], trig: [[/^butterfly/, 'butterfly', 130, 600, 420, 430], [/^chocolate/, 'chime']]},
  14: {amb: [['sparkles', [[36, 36], [410, 330], [400, 360]]], ['floaters', 'heart', [[300, 280]], 3200, '#f4a6bd']]},
  15: {sound: 'birds', amb: [['leaves', '#7fb36a', [0, 432], 1800], ['glow', 400, 20, 160, '#fff3b055']], trig: [[/^hurricanes/, 'whoosh']]},
  16: {amb: [['sparkles', [[18, 178], [18, 238], [18, 302], [395, 238], [26, 538]]]], trig: [[/^Drained/, 'meter', 'grey'], [/^Angry/, 'meter', 'red'], [/^calm/, 'meter', 'blue']]},
  17: {amb: [['cutfloat', 'bubbles'], ['floaters', 'bubble', [[320, 140], [360, 120]], 1300], ['floaters', 'heart', [[300, 470]], 3500, '#f4a6bd']], trig: [[/^chai/, 'chime'], [/^bubble/, 'pop']]},
  18: {sound: 'fan', amb: [['lights', [[5, 130], [70, 150], [140, 162], [215, 166], [290, 160], [360, 145], [428, 125]]], ['glow', 330, 560, 60, '#ffe9a855']], trig: [[/^hope/, 'hope', 300, 520]]},
  19: {sound: 'crickets', amb: [['stars', 200, 300, 140, 110, 12], ['sparkles', [[330, 40], [405, 205], [400, 610]]], ['floaters', 'zzz', [[150, 380]], 2600]], trig: [[/^stars/, 'shoot', 380, 300]]},
  20: {amb: [['fog'], ['fog']], trig: [[/^blurred/, 'whoosh']]},
  21: {sound: 'drone', amb: [['rings', 214, 300, 1600], ['glow', 300, 230, 160, '#ffb46a33'], ['sparkles', [[350, 40], [405, 200], [400, 470]]]], trig: [[/^radio/, 'chime', 432], [/^massage/, 'chime', 432]]},
  22: {amb: [['rings', 319, 175, 1400], ['floaters', 'note', [[319, 175]], 2200, '#4cb9c1'], ['sparkles', [[405, 300], [400, 470], [30, 600]]]]},
  23: {sound: 'crickets', amb: [['sparkles', [[30, 40], [110, 42], [70, 72], [405, 60], [400, 300]]], ['floaters', 'star', [[216, 560]], 2400, '#f6c330']], trig: [[/^universe/, 'burst', 216, 560], [/^Splash|^splashed/, 'pop']]},
  24: {amb: [['sparkles', [[20, 200], [425, 200], [40, 470], [410, 600], [300, 40]]], ['floaters', 'heart', [[216, 520]], 2000, '#f06a9b']]},
  /* ---- Chapter 2 ---- */
  25: {amb: [['sparkles', [[60, 80], [380, 540], [340, 110], [70, 600]]], ['floaters', 'chat', [[90, 140], [330, 300]], 2400, '#c9b3ef'], ['floaters', 'heart', [[300, 140]], 3000, '#f06a9b']]},
  26: {amb: [['floaters', 'ping', [[330, 290]], 1800], ['floaters', 'chat', [[260, 160]], 2600, '#e8ddf5']], trig: [[/^86/, 'pings', 330, 300], [/^invisible/, 'whoosh'], [/^tight/, 'beat']]},
  27: {amb: [['floaters', 'q', [[160, 250], [130, 270]], 1700, '#8b6fc0']], trig: [[/^scribbled/, 'chime', 520], [/^breath/, 'chime', 660]]},
  28: {amb: [['floaters', 'heart', [[380, 400], [330, 470]], 2200, '#f4a6bd'], ['lights', [[160, 352], [200, 360], [240, 364], [280, 362], [320, 356], [360, 350], [400, 343]]]], trig: [[/^heartbreak/, 'breakheart', 300, 470], [/^chance/, 'burst', 300, 470]]},
  29: {amb: [['sparkles', [[400, 50], [410, 240], [380, 330], [410, 600]]]], trig: [[/^hugged/, 'hearts', 140, 270], [/^Relief/, 'heartpop', 158, 390], [/^Love/, 'heartpop', 210, 390], [/^Connection/, 'heartpop', 262, 390]]},
  30: {amb: [['floaters', 'q', [[120, 230], [330, 200]], 1500, '#f6c330'], ['sparkles', [[30, 60], [40, 360], [400, 420], [390, 600]]]], trig: [[/^quiz/i, 'chime', 700], [/^Relief/, 'heartpop', 148, 566], [/^Love/, 'heartpop', 199, 566], [/^Connection/, 'heartpop', 246, 566]]},
  31: {amb: [['sparkles', [[405, 60], [390, 260], [400, 600], [20, 620]]], ['floaters', 'star', [[220, 240]], 2600, '#f6c330']]},
  32: {amb: [['sparkles', [[405, 50], [415, 300], [410, 560]]], ['floaters', 'heart', [[30, 360]], 2600, '#f4a6bd']], trig: [[/^Queen/, 'crown', 300, 150], [/^Glow/, 'burst', 300, 480]]},
  33: {amb: [['floaters', 'ping', [[290, 250]], 2600], ['sparkles', [[30, 80], [15, 190], [20, 610]]]], trig: [[/^brave/, 'chime', 880]]},
  34: {sound: 'birds', amb: [['leaves', '#7fb36a', [240, 432], 2200]], trig: [[/^crush/, 'hearts', 320, 160], [/^red/, 'heartpop', 200, 307], [/^fast/, 'beat'], [/^screamed/, 'giggle', 330, 300]]},
  35: {sound: 'crickets', amb: [['stars', 300, 70, 110, 170, 10], ['rings', 216, 200, 2600], ['glow', 216, 200, 220, '#ffffff22']], trig: [[/^bubble/, 'burst', 216, 230], [/^respect/, 'chime', 660]]},
  36: {amb: [['rings', 312, 190, 2200], ['floaters', 'heart', [[312, 180]], 2400, '#c9b3ef']], trig: [[/^NO/, 'chime', 990]]},
  37: {amb: [['sparkles', [[30, 300], [410, 300], [400, 560]]], ['floaters', 'heart', [[300, 380]], 3000, '#f4a6bd']], trig: [[/^private/, 'chime', 880], [/^personal/, 'chime', 880]]},
  38: {amb: [['sparkles', [[400, 40], [30, 40], [380, 300], [20, 620]]]], trig: [[/^victory/, 'burst', 340, 230], [/^cold/, 'whoosh'], [/^popular/, 'breakheart', 330, 470]]},
  39: {amb: [['floaters', 'q', [[90, 120]], 2200, '#8b6fc0']], trig: [[/^slap/, 'slap'], [/^rolled/, 'whoosh'], [/^Huh/, 'chime', 440]]},
  40: {amb: [['fog'], ['fog'], ['floaters', 'q', [[120, 420], [330, 200]], 1500, '#9a8fb5']], trig: [[/^tsunami/, 'beat'], [/^walked/, 'whoosh']]},
  41: {amb: [['floaters', 'chat', [[330, 160], [300, 230]], 2400, '#fde3ec']], trig: [[/^WON/, 'burst', 330, 300], [/^Trophy/, 'chime', 880], [/^whispered/, 'whoosh']]},
  42: {amb: [['glow', 180, 560, 120, '#bfe3ff44'], ['fog']], trig: [[/^manipulation/, 'whoosh'], [/^truth/, 'chime', 660]]},
  43: {amb: [['sparkles', [[60, 140], [400, 600], [30, 620]]], ['floaters', 'heart', [[300, 480]], 2400, '#f4a6bd']], trig: [[/^hugged/, 'hearts', 300, 470], [/^heart/, 'heartpop', 300, 520]]},
  44: {sound: 'fan', amb: [['lights', [[250, 140], [290, 146], [330, 150], [370, 150], [410, 146]]], ['stars', 375, 150, 50, 50, 4]], trig: [[/^buzzed/, 'buzz', 340, 560], [/^Riha:/, 'ping']]},
  45: {amb: [['fog']], trig: [[/^thunderstorm/, 'flashq', 0, 0, 432, 260], [/^Silence/, 'whoosh']]},
  46: {sound: 'crickets', amb: [['lights', [[20, 120], [60, 112], [100, 104], [140, 100], [180, 100], [230, 104], [280, 112]]], ['stars', 340, 120, 50, 70, 5]], trig: [[/^heart\./, 'heartpop', 140, 380], [/^sees/, 'hope', 300, 560]]},
  47: {sound: 'fan', amb: [['lights', [[40, 92], [100, 100], [160, 104], [220, 104], [280, 100], [340, 94], [400, 88]]]], trig: [[/^thudding/, 'beat'], [/^ears/, 'hearts', 300, 300]]},
  48: {amb: [['floaters', 'heart', [[280, 250], [200, 330]], 1700, '#f4a6bd'], ['sparkles', [[30, 40], [410, 100], [400, 600]]]], trig: [[/^hug/, 'hearts', 260, 300], [/^Deal/, 'burst', 370, 600]]}
};

/* fx runtime: each rendered page gets a context that maps points to its layer */
const live = [];
const clearFx = () => { while (live.length) { const c = live.pop(); c.timers.forEach(clearInterval); c.tos.forEach(clearTimeout) } };
function fxCtx(root, P, mode) {
  const c = {root, P, mode, timers: [], tos: []};
  c.place = (x, y, any) => {
    if (mode === 'book') return {el: $('.fx.fxtop', root) || $('.fx', root), l: x / PW * 100, t: y / PH * 100, k: root.clientWidth / PW};
    for (const im of $$('.simg', root)) {
      const b = JSON.parse(im.dataset.box);
      if (x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3]) return {el: $('.fx', im), l: (x - b[0]) / (b[2] - b[0]) * 100, t: (y - b[1]) / (b[3] - b[1]) * 100, k: im.clientWidth / (b[2] - b[0])};
    }
    if (!any) return null;
    return {el: $(':scope>.fx', root), l: x / PW * 100, t: (y / PH * 100) % 100, k: root.clientWidth / PW};
  };
  live.push(c); return c;
}
const spawn = (pl, html, size, css, life) => {
  if (!pl) return; const d = document.createElement('div'); d.className = 'fxe'; d.innerHTML = html;
  const px = size * Math.max(pl.k, .6);
  d.style.cssText = `left:${pl.l}%;top:${pl.t}%;width:${px}px;height:${px}px;margin:${-px / 2}px 0 0 ${-px / 2}px;` + css;
  pl.el.appendChild(d); if (life) setTimeout(() => d.remove(), life); return d };
const R = (a, b) => a + Math.random() * (b - a);

const AMB = {
  sparkles(c, spots) { for (const [x, y] of spots) { const pl = c.place(x, y, true); spawn(pl, SH.star(['#f6c330', '#f4a6bd', '#c9b3ef'][Math.floor(R(0, 3))]), R(10, 16), `animation:tw ${R(1.6, 3)}s ease-in-out ${R(0, 2)}s infinite`) } },
  floaters(c, kind, from, every, col = '#f4a6bd') {
    const go = () => { const [x, y] = from[Math.floor(R(0, from.length))]; const pl = c.place(x, y, c.mode === 'story'); spawn(pl, SH[kind](col), R(10, 18), `--dx:${R(-30, 40)}px;--dy:${R(-90, -170)}px;animation:rise ${R(3, 5)}s ease-out forwards`, 5200) };
    go(); c.timers.push(setInterval(go, every)) },
  leaves(c, col, [x0, x1], every) { const go = () => { const pl = c.mode === 'book' ? c.place(R(x0, x1), R(-10, 60)) : c.place(R(0, PW), R(0, 200), true); spawn(pl, SH.leaf(col), R(10, 16), `--dx:${R(-120, 40)}px;--dy:${R(260, 520)}px;--r:${R(180, 540)}deg;animation:fall ${R(6, 10)}s linear forwards`, 10500) }; go(); c.timers.push(setInterval(go, every)) },
  glow(c, x, y, r, col) { const pl = c.place(x, y, true); spawn(pl, SH.glow(col), r, `filter:blur(${r / 6}px);animation:glow 5s ease-in-out infinite`) },
  rings(c, x, y, every) { const go = () => { const pl = c.place(x, y); if (!pl) return; const d = document.createElement('div'); d.className = 'fxe'; const s = 60 * Math.max(pl.k, .6);
    d.style.cssText = `left:${pl.l}%;top:${pl.t}%;width:${s}px;height:${s}px;border:2px solid #4cb9c1aa;border-radius:50%;animation:ring 2.6s ease-out forwards`; pl.el.appendChild(d); setTimeout(() => d.remove(), 2700) }; go(); c.timers.push(setInterval(go, every)) },
  flash(c, x, y, w, h) { const pl = c.place(x + w / 2, y + h / 2); if (!pl) return; const d = spawn(pl, '', 10, ''); const k = pl.k;
    d.style.cssText = `left:${pl.l}%;top:${pl.t}%;width:${w * k}px;height:${h * k}px;margin:${-h * k / 2}px 0 0 ${-w * k / 2}px;background:radial-gradient(#fff,#fff0 70%);opacity:0;animation:flash 5.5s ease-out infinite;mix-blend-mode:screen` },
  rain(c, x, y, w) { const go = () => { for (let i = 0; i < 3; i++) { const pl = c.place(x + R(0, w), y + R(0, 10)); spawn(pl, SH.drop(), 12, `animation:rain ${R(.7, 1.1)}s linear forwards`, 1200) } }; c.timers.push(setInterval(go, 260)) },
  fog(c) { const el = c.mode === 'book' ? $('.fx', c.root) : $(':scope>.fx', c.root); if (!el) return; const d = document.createElement('div'); d.className = 'fxe';
    d.style.cssText = `left:-30%;top:${R(10, 70)}%;width:160%;height:${R(20, 35)}%;background:radial-gradient(ellipse,#ffffff55,#fff0 65%);filter:blur(12px);animation:fog ${R(14, 22)}s ease-in-out ${R(0, -10)}s infinite alternate`; el.appendChild(d) },
  stars(c, x, y, w, h, n) { for (let i = 0; i < n; i++) { const pl = c.place(x + R(0, w), y + R(0, h)); spawn(pl, SH.star('#fff6c8'), R(4, 9), `animation:tw ${R(1.2, 3)}s ease-in-out ${R(0, 2)}s infinite`) } },
  lights(c, pts) { if (c.mode !== 'book') { const im = $('.simg', c.root); if (!im) return } for (const [x, y] of pts) { const pl = c.place(x, y); if (!pl) continue; spawn(pl, SH.glow('#ffe58a'), 9, `filter:blur(1px);box-shadow:0 0 12px #ffe58a;border-radius:50%;animation:tw ${R(1, 2.4)}s ease-in-out ${R(0, 1.5)}s infinite`) } },
  cutfloat(c, name) { $$(`.cut[data-cut="${name}"]`, c.root).forEach(e => e.classList.add('floaty')) }
};
const ACT = {
  clock(c) { $$('.cut[data-cut="clock"]', c.root).forEach(e => { e.classList.remove('ring'); void e.offsetWidth; e.classList.add('ring') }); S.bell() },
  balloon(c, x, y) { const pl = c.place(x, y, true); const d = spawn(pl, SH.balloon(), 34, 'transform-origin:50% 100%;animation:inflate 2.4s ease-out forwards'); if (d) d.dataset.balloon = 1 },
  pop(c, x, y) { const b = $('[data-balloon]', c.root); if (b) { b.style.animation = 'popb .35s ease-out forwards'; setTimeout(() => b.remove(), 400) } S.pop() },
  splat(c, x, y) { const pl = c.place(x, y, true); spawn(pl, SH.splat(), 120, 'animation:burst 1.8s ease-out forwards;transform:translate(-50%,-50%);margin:0', 1900); S.splat();
    const r = c.root; r.style.animation = 'shake .4s'; setTimeout(() => r.style.animation = '', 450) },
  giggle(c, x, y) { for (let i = 0; i < 3; i++) setTimeout(() => spawn(c.place(x + R(-10, 20), y, true), SH.hehe(), 44, `--dx:${R(-20, 30)}px;--dy:-70px;animation:rise 2.2s ease-out forwards`, 2300), i * 300); S.giggle() },
  beat(c) { c.root.classList.remove('beat'); void c.root.offsetWidth; c.root.classList.add('beat'); S.thump(); setTimeout(S.thump, 1000); setTimeout(S.thump, 2000) },
  whoosh() { S.whoosh() },
  chime(c, f) { S.chime(typeof f === 'number' ? f : 880) },
  butterfly(c, x0, y0, x1, y1) { const a = c.place(x0, y0, true), b = c.place(x1, y1, true); if (!a) return; const k = a.k, W = c.root.clientWidth, H = c.root.clientHeight;
    const d = document.createElement('div'); d.className = 'fxe'; d.innerHTML = SH.butterfly(); const s = 34 * Math.max(k, .7);
    const X0 = a.l / 100 * W, Y0 = a.t / 100 * H, X1 = (b ? b.l : 90) / 100 * W, Y1 = (b ? b.t : 10) / 100 * H;
    d.style.cssText = `left:0;top:0;width:${s}px;height:${s}px;offset-path:path('M ${X0} ${Y0} C ${X0 + 80} ${Y0 - 160}, ${X1 - 120} ${Y1 + 120}, ${X1} ${Y1}');offset-rotate:0deg;animation:fly 6s ease-in-out forwards`;
    (c.mode === 'book' ? $('.fx.fxtop', c.root) : $(':scope>.fx', c.root)).appendChild(d); setTimeout(() => d.remove(), 6100) },
  hope(c, x, y) { const pl = c.place(x, y, true); spawn(pl, SH.glow('#ffe58a'), 26, '--dx:0px;--dy:-220px;filter:blur(2px);box-shadow:0 0 30px 10px #ffe58a88;border-radius:50%;animation:rise 5s ease-out forwards', 5100); S.chime(660) },
  shoot(c, x, y) { const pl = c.place(x, y, true); spawn(pl, `<svg viewBox="0 0 120 6"><defs><linearGradient id="sg"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff0"/></linearGradient></defs><rect width="120" height="3" rx="1.5" fill="url(#sg)"/></svg>`, 110, 'animation:shoot 1.4s ease-out forwards', 1500); S.chime(1040) },
  burst(c, x, y) { for (let i = 0; i < 10; i++) spawn(c.place(x, y, true), SH.star(['#f6c330', '#f4a6bd', '#7fcfd3'][i % 3]), R(10, 18), `--dx:${R(-90, 90)}px;--dy:${R(-130, -20)}px;animation:rise ${R(1.4, 2.4)}s ease-out forwards`, 2500); S.chime(990) },
  pings(c, x, y) { for (let i = 0; i < 6; i++) setTimeout(() => spawn(c.place(x + R(-20, 20), y, true), SH.ping(), R(16, 24), `--dx:${R(-60, 60)}px;--dy:${R(-150, -60)}px;animation:rise 2.2s ease-out forwards`, 2300), i * 140); S.ping() },
  hearts(c, x, y) { for (let i = 0; i < 9; i++) spawn(c.place(x, y, true), SH.heart(['#f06a9b', '#e0463c', '#f4a6bd'][i % 3]), R(12, 22), `--dx:${R(-90, 90)}px;--dy:${R(-150, -40)}px;animation:rise ${R(1.6, 2.6)}s ease-out forwards`, 2700); S.chime(784) },
  heartpop(c, x, y) { spawn(c.place(x, y, true), SH.heart('#e0463c'), 22, 'animation:popb .9s ease-out forwards', 1000); S.tone(880, .2, 'sine', .04) },
  breakheart(c, x, y) { spawn(c.place(x, y, true), SH.broken(), 30, 'animation:burst 1.6s ease-out forwards;transform:translate(-50%,-50%);margin:0', 1700); S.tone(300, .4, 'triangle', .04, 0, 150) },
  crown(c, x, y) { spawn(c.place(x, y, true), SH.crown(), 44, 'animation:burst 2s ease-out forwards;transform:translate(-50%,-50%);margin:0', 2100); S.chime(1046) },
  slap(c) { const r = c.root; r.style.animation = 'shake .35s'; setTimeout(() => r.style.animation = '', 400); S.thump() },
  buzz(c, x, y) { spawn(c.place(x, y, true), SH.chat('#25c06a'), 30, '--dx:0px;--dy:-60px;animation:rise 1.8s ease-out forwards', 1900); S.buzz() },
  flashq(c, x, y, w, h) { AMB.flash(c, x, y, w, h); S.noise(1.2, .08, 160) },
  meter(c, col) { S.chime({grey: 520, red: 700, blue: 600}[col] || 800) }
};
const THEME = {3: [['ping', null], ['chat', '#c9b3ef']], 4: [['star', '#f6c330'], ['bubble', null]], 5: [['heart', '#f4a6bd'], ['star', '#f9c5d1']], 6: [['heart', '#f4a6bd'], ['star', '#f9c5d1']],
  7: [['heart', '#f4a6bd'], ['star', '#c9b3ef']], 8: [['star', '#f6c330'], ['heart', '#c9b3ef']], 9: [['heart', '#c9b3ef'], ['star', '#7fcfd3']], 10: [['star', '#f6c330'], ['heart', '#f06a9b']]};
const genFx = {};
function genericFx(P) {
  if (genFx[P]) return genFx[P]; const n = chOf(P), th = THEME[n]; if (!th) return null;
  let seed = P * 9301 + 49297; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const spots = Array.from({length: 4}, () => [rnd() < .5 ? 8 + rnd() * 22 : 402 + rnd() * 22, 40 + rnd() * 560]);
  const [a, b] = th; const words = (PG[P] && PG[P].words || []).map(w => w[0].toLowerCase()).join(' ');
  const amb = [['sparkles', spots], ['floaters', a[0], [[rnd() < .5 ? 30 : 400, 600]], 3200, a[1] || '#f4a6bd'], ['floaters', b[0], [[rnd() < .5 ? 24 : 408, 520]], 4100, b[1] || '#c9b3ef']];
  const night = /\b(night|stars|moon|bedtime)\b/.test(words);
  return genFx[P] = {amb, sound: night ? 'crickets' : null};
}
const GTRIG = [[/^hug/i, 'hearts'], [/^(laugh|giggl)/i, 'giggle'], [/^(phone|buzz|ping|notification)/i, 'buzz'], [/^stars?$/i, 'shoot'], [/^(OMG|wow|yay|yayy)/i, 'burst'], [/^heart[,.!]?$/i, 'heartpop'], [/^(breath|breathe)/i, 'chime']];
let gLast = 0;
function startFx(root, P, mode) {
  const f = FX[P] || genericFx(P); if (!f) return; const c = fxCtx(root, P, mode);
  if (!store.motion0) for (const [k, ...a] of f.amb || []) AMB[k] && AMB[k](c, ...a);
  for (const k of f.onload || []) c.tos.push(setTimeout(() => ACT[k](c), 900));
  root._fx = c;
}
function trigger(P, word, el) {
  const f = FX[P]; const t = word.replace(/^[“"‘(]+/, '');
  if (f && f.trig) { for (const [re, act, ...a] of f.trig) if (re.test(t)) { for (const c of live) if (c.P === P && document.contains(c.root)) ACT[act](c, ...a); return } }
  if (!el || Date.now() - gLast < 4000) return;
  const g = GTRIG.find(([re]) => re.test(t)); if (!g) return; gLast = Date.now();
  for (const c of live) { if (c.P !== P || !document.contains(c.root) || !c.root.contains(el)) continue;
    const R0 = c.root.getBoundingClientRect(), r = el.getBoundingClientRect(); const x0 = (r.left + r.width / 2 - R0.left) / R0.width * PW, y0 = (r.top - R0.top) / R0.height * PH;
    const layer = c.mode === 'book' ? ($('.fx.fxtop', c.root) || $('.fx', c.root)) : $(':scope>.fx', c.root); if (!layer) continue;
    const cc = Object.assign({}, c, {place: (x, y) => ({el: layer, l: (x0 + (x - x0)) / PW * 100, t: (y0 + (y - y0)) / PH * 100, k: c.root.clientWidth / PW})});
    ACT[g[1]](cc, x0, y0) }
}


/* ---------- chapters ---------- */
const CHS = [
  {n: 0, file: 'data/ch0.json', r: [1, 8], label: 'Welcome', title: 'Before You Begin', sub: 'The cover, a hello from Infano.Care, expert notes and Gigi’s welcome', blurb: 'Meet Gigi, hear from the psychologist and gynaecologist who helped write this book, and find out what is inside.', quote: 'Know your body. Guard your mind. Speak your truth.', hero: 'art/p6_sA.webp', heroAlt: 'Gigi waving hello', acts: [], mins: 8, kind: 'front'},
  {n: 1, file: 'data/ch1.json', r: [9, 24], title: 'Mind Matters', sub: 'Mental health & wellbeing for a Gen Z world', blurb: 'Join Gigi on the day a broken tiffin sets off a storm in her head, and find out what helped.',
   quote: 'It’s okay not to be okay. Healing is part of the hustle.', hero: 'art/p13_sA.webp', heroAlt: 'Gigi and her best friend Riha sitting together under a tree', acts: ['storm', 'mood'], mins: 12, doneMsg: 'Gigi survived the storm, and so did you. Now try her tools.'},
  {n: 2, file: 'data/ch2.json', r: [25, 48], title: 'Heart to Heart', sub: 'Real talk on relationships & communication', blurb: 'One unanswered sticker, a pushy crush question and a guilt-trip from her bestie. Watch Gigi learn to speak her truth.',
   quote: 'If it’s not real, it’s just noise. Speak your truth.', hero: 'art/p29_sA.webp', heroAlt: 'Gigi, Saira and Tanvi in a group hug', acts: ['flags', 'chat'], mins: 18, doneMsg: 'Gigi learned to speak her truth. Your turn to practise.'},
  {n: 3, file: 'data/ch3.json', r: [49, 66], title: 'Cyber Safe', sub: 'Thriving online with smart digital citizenship', blurb: 'One mean comment on a #NoFilter selfie turns Gigi\'s Sunday upside down. Then a classmate gets bullied in a viral reel.',
   quote: 'Post it like your future self is watching.', hero: 'art/p52_sA.webp', heroAlt: 'Gigi looking at a mean comment on her phone', acts: ['shield', 'phish'], mins: 14, doneMsg: 'Your screen is a window, not a mirror. Now lock it down.'},
  {n: 4, file: 'data/ch4.json', r: [67, 105], title: 'Puberty Unplugged', sub: 'Hormonal changes & mood swings: what\'s really going on?', blurb: 'Gigi falls asleep and wakes up on Puberty Planet: Hormone HQ, the Sweat Squad, the Skin Drama Zone and the Mood Swing Museum.',
   quote: 'My mood is like Wi-Fi: strong one second, gone the next.', hero: 'art/p70_sA.webp', heroAlt: 'Gigi writing in her journal on a beanbag', acts: ['passport', 'glowkit'], mins: 28, doneMsg: 'Hi… new you! Time to explore and glow.'},
  {n: 5, file: 'data/ch5.json', r: [106, 132], title: 'The Red Dot Journey 1', sub: 'Understanding your cycle, flow & irregularities', blurb: 'Gigi\'s little cousin Tara gets her first period, and Gigi explains the whole cycle as a four-episode K-Drama.',
   quote: 'Periods aren’t taboo, they’re just a part of the vibe. Own it.', hero: 'art/p109_sA.webp', heroAlt: 'Gigi helping Tara in the school washroom', acts: ['cycle', 'crown'], mins: 24, doneMsg: 'Season complete! Now replay the drama your way.'},
  {n: 6, file: 'data/ch6.json', r: [133, 146], title: 'The Red Dot Journey 2', sub: 'Breaking taboos, hygiene and embracing change', blurb: 'A school trip, a pad left too long, and a visit to Dr. Bloom: Gigi learns why hygiene is power.',
   quote: 'Periods aren’t a hush-hush thing. They’re a power thing.', hero: 'art/p135_sA.webp', heroAlt: 'Gigi in a tent on the school trip', acts: ['kit', 'mythjar'], mins: 16, doneMsg: 'Wrap it right, bin it tight. Now pack like a pro.'},
  {n: 7, file: 'data/ch7.json', r: [147, 166], title: 'The Red Dot Journey 3', sub: 'Discomforts, disorders & infections: understanding your body', blurb: 'Two missed periods send Gigi into a Google spiral, until Tara Maasi helps her learn to listen to her body.',
   quote: 'It’s not ‘just a period.’ It’s my body talking, and I’m finally listening.', hero: 'art/p159_sA.webp', heroAlt: 'Gigi and Maasi talking on the balcony', acts: ['decoder', 'diary'], mins: 24, doneMsg: 'Your body is not punishing you. It\'s talking. Let\'s listen.'},
  {n: 8, file: 'data/ch8.json', r: [167, 198], title: 'Breaking the Pressure', sub: 'Balancing academics, social pressures & self-worth', blurb: 'The Toppers Club, party aunties asking about JEE, and a failed test. Gigi finds her own voice.',
   quote: 'It’s not about being perfect; it’s about being you, unapologetically.', hero: 'art/p168_sA.webp', heroAlt: 'Gigi studying late at her desk', acts: ['cooker', 'mirror'], mins: 32, doneMsg: 'You are more than your marks. Let the steam out.'},
  {n: 9, file: 'data/ch9.json', r: [199, 220], title: 'Smart Choices', sub: 'Personal safety, POCSO & empowerment', blurb: 'A frightening moment on the school bus sparks a skit, and a movement. Know your rights, your circle and your code word.',
   quote: 'Your boundaries aren’t up for debate. Only you decide who gets in.', hero: 'art/p204_sA.webp', heroAlt: 'Gigi and friends planning the skit', acts: ['court', 'circle'], mins: 22, doneMsg: 'Being safe is not a wish. It\'s your right.'},
  {n: 10, file: 'data/ch10.json', r: [221, 229], label: 'Epilogue', title: 'The Walk That Said It All', sub: 'Mall diaries and real talk', blurb: 'Gigi and Riha walk home after a day out and look back on everything they\'ve learned, from the first red dot to finding their voice.',
   quote: 'Tie the laces properly, be brave, and walk it anyway.', hero: 'art/p228_sA.webp', heroAlt: 'Gigi writing in her diary under the night sky', acts: ['letter', 'recap'], mins: 9, doneMsg: 'You made it through the whole Awkward Age. 💜'},
  {n: 11, file: 'data/ch11.json', r: [230, 232], label: 'The End', title: 'Thank You, Bestie', sub: 'A thank-you, the back cover and an invite to the Infano.Care community', blurb: 'Gigi’s journey ends here, but yours is just starting. Join girls like you on Instagram and in the Infano.Care community.', quote: 'Be ~You~tiful from the inside.', hero: 'art/p228_sA.webp', heroAlt: 'Gigi writing in her diary under the night sky', acts: [], mins: 3, kind: 'back'}
];
let PG = {}, ORD = {}, CHAP = 1, views = [], vi = 0, layoutNow = 'book', spreadNow = false, route = '';
const app = $('#app');
const chOf = P => (CHS.find(c => P >= c.r[0] && P <= c.r[1]) || CHS[0]).n;
const CB = n => CHS.find(c => c.n === n);
const chName = n => CB(n).label || 'Chapter ' + n;
const STORY_CH = CHS.filter(c => c.n >= 1 && c.n <= 10);
const CH = {}, LOADING = {};
function ensureCh(n) { if (CH[n]) return Promise.resolve(CH[n]); return LOADING[n] || (LOADING[n] = fetch(CB(n).file).then(r => r.json()).then(j => { CH[n] = j; j.pages.forEach(p => PG[p.id] = p); ORD[n] = j.pages.map(p => p.id); return j })) }
for (const c of CHS) { ORD[c.n] = []; for (let p = c.r[0]; p <= c.r[1]; p++) ORD[c.n].push(p) }
const fontK = {n: .888, p: .85, t: .837, emoji: .88};
function resolveLayout() {
  const isMob = innerWidth < 760;
  const pref = isMob ? (store.layoutMobile || 'auto') : (store.layout || 'auto');
  const L = pref === 'auto' ? (isMob ? 'story' : 'book') : pref;
  return {L, spread: false};
}
// spread: first and last pages stand alone, the rest are pairs
function buildViews(spread) {
  const o = ORD[CHAP], v = [];
  if (!spread) { o.forEach(p => v.push([p])); return v }
  v.push([o[0]]); const rest = o.slice(1), last = rest.length % 2 ? rest.pop() : null;
  for (let i = 0; i < rest.length; i += 2) v.push(rest.slice(i, i + 2));
  if (last != null) v.push([last]);
  return v;
}

function wordSpan(i, w, styled) {
  const [t, , , , f, wt, it, col] = w; const g = glKey(t);
  let st = '';
  if (styled) { if (wt >= 600) st += 'font-weight:700;'; if (it) st += 'font-style:italic;'; if (col && !/^#2[0-9a-f]2[0-9a-f]2/.test(col) && col !== '#000000' && col !== '#020208') st += `color:${col};`; if (f === 'emoji') st += 'font-style:normal;' }
  return `<span class="w${g ? ' gl' : ''}" data-w="${i}"${g ? ` data-g="${g}"` : ''}${st ? ` style="${st}"` : ''}>${esc(t)}</span>`;
}
const HOT = {16: [['moodmeter', 186, 282, 'Try the Mood Meter'], ['try-color', 334, 585, 'Color my mood']], 17: [['breath', 200, 592, 'Breathe with Gigi']],
  21: [['hz', 218, 322, 'Listen']], 22: [['hz', 319, 226, 'Play 432 Hz']],
  31: [['quiz', 216, 318, 'Take the quiz']], 33: [['scenes', 330, 175, 'Play the scenes']], 36: [['mybubble', 312, 318, 'Build your bubble']], 37: [['scenes', 330, 300, 'Play the scenes']]};
const ACTLINK = {56: 'shield', 58: 'phish', 74: 'passport', 95: 'glowkit', 113: 'cycle', 125: 'crown', 134: 'mythjar', 144: 'kit', 154: 'diary', 159: 'decoder', 187: 'cooker', 198: 'mirror', 213: 'court', 216: 'circle', 223: 'recap', 229: 'letter'};
const actName = k => (window.ACTS && ACTS.info[k] || [k])[0];
function bookPage(p, pw) {
  if (p.custom) return customPage(p, 'book', pw);
  const P = p.id, d = document.createElement('div');
  d.className = 'bpage'; d.dataset.p = P; d.style.setProperty('--pw', pw + 'px');
  let h = `<img class="bg" src="art/p${P}_bg.webp" alt="">`;
  const box = b => `left:${b[0] / PW * 100}%;top:${b[1] / PH * 100}%;width:${(b[2] - b[0]) / PW * 100}%;height:${(b[3] - b[1]) / PH * 100}%`;
  for (const l of p.layers) h += `<img class="lyr" src="art/p${P}_ill.webp" style="${box(l.box)}" alt="">`;
  h += `<div class="fx"></div>`;
  for (const c of p.cuts) h += `<img class="lyr cut" data-cut="${c.name}" src="art/p${P}_${c.name}.webp" style="${box(c.box)};z-index:4;transform-origin:50% 80%" alt="">`;
  p.words.forEach((w, i) => {
    const [t, x, y, s, f, wt, it, col] = w; const g = glKey(t);
    h += `<span class="bw f-${f}${g ? ' gl' : ''}" data-w="${i}"${g ? ` data-g="${g}"` : ''} style="left:${x / PW * 100}%;top:${(y - (fontK[f] || .888) * s) / PH * 100}%;font-size:${s / PW * 100}cqw;color:${col};font-weight:${wt};font-style:${it ? 'italic' : 'normal'}">${esc(t)}</span>`;
  });
  for (const [url, x0, y0, x1, y1, lab, ly] of LINKS[P] || []) h += `<a class="qrlink" href="${url}" target="_blank" rel="noopener" aria-label="${esc(lab)}" title="${esc(lab)}" style="left:${x0 / PW * 100}%;top:${y0 / PH * 100}%;width:${(x1 - x0) / PW * 100}%;height:${(y1 - y0) / PH * 100}%"></a><a class="hot go qrlab" href="${url}" target="_blank" rel="noopener" style="left:${(x0 + x1) / 2 / PW * 100}%;top:${(ly || y1 + 16) / PH * 100}%">${esc(lab)} ↗</a>`;
  h += `<div class="fx fxtop"></div>`;
  for (const [k, x, y, label] of HOT[P] || []) h += `<button class="hot" data-wid="${k}" style="left:${x / PW * 100}%;top:${y / PH * 100}%">${label}</button>`;
  if (ACTLINK[P]) h += `<button class="hot go" data-go="${ACTLINK[P]}" style="left:50%;top:95.5%">✨ Try it: ${esc(actName(ACTLINK[P]))}</button>`;
  h += linkButtons(P);
  if (P === 7) h += `<div class="s-chjump">${STORY_CH.map(c => `<button class="btn ghost" data-go="c${c.n}">${c.n <= 9 ? c.n + '. ' : ''}${esc(c.title)}</button>`).join('')}</div>`;
  if (chOf(P) >= 1 && chOf(P) <= 2) h += `<span class="folio">${ORD[chOf(P)].indexOf(P) + 1}</span>`;
  d.innerHTML = h;
  return d;
}

const BT = {h1: 's-h1', h2: 's-h2', h3: 's-h3', kicker: 's-kicker', sub: 's-sub', p: 's-p', q: 's-q', li: 's-li', note: 's-note', bubble: 's-bubble', blank: 's-blank', diary: 's-diary', boxh: 's-boxh', tip: 's-tip', glowh: 's-glowh', glow: 's-glow', step: 's-step', chips: 'chips', opt: 's-opt', ans: 's-ans', tl: 's-tl', text: 's-text'};
function storyPage(p) {
  if (p.custom) return customPage(p, 'story');
  const P = p.id, d = document.createElement('article');
  d.className = 'story'; d.dataset.p = P; d.style.setProperty('--fs', store.fs + 'px');
  let h = '<div class="fx"></div>';
  if (p.mode === 'fixed') { const b = bookPage(p, 560); b.style.width = '100%'; b.style.borderRadius = '12px'; d.innerHTML = h; d.appendChild(b); d.classList.add('fixed'); return d }
  const ov = {};
  for (const b of p.blocks) if (b.t === 'ov' && b.img) (ov[b.img] ??= []).push(...b.w.map(x => x[0]));
  for (const b of p.blocks) {
    if (b.t === 'img') { const bx = p.imgs[b.key]; if (!bx) continue; const W = bx[2] - bx[0], H = bx[3] - bx[1];
      let o = `<figure class="simg" data-box="${JSON.stringify(bx)}"><img class="base" src="art/p${P}_s${b.key}.webp" alt="" loading="lazy">`;
      for (const c of p.cuts) { const cb = c.box; if (cb[0] >= bx[0] - 1 && cb[2] <= bx[2] + 1 && cb[1] >= bx[1] - 1 && cb[3] <= bx[3] + 1)
        o += `<img class="lyr cut" data-cut="${c.name}" src="art/p${P}_${c.name}.webp" style="left:${(cb[0] - bx[0]) / W * 100}%;top:${(cb[1] - bx[1]) / H * 100}%;width:${(cb[2] - cb[0]) / W * 100}%;height:${(cb[3] - cb[1]) / H * 100}%;transform-origin:50% 80%" alt="">` }
      for (const i of ov[b.key] || []) { const [t, x, y, s, f, wt, it, col] = p.words[i];
        o += `<span class="ow f-${f}" data-w="${i}" style="left:${(x - bx[0]) / W * 100}%;top:${(y - (fontK[f] || .888) * s - bx[1]) / H * 100}%;font-size:${s / W * 100}cqw;color:${col};font-weight:${wt};font-style:${it ? 'italic' : 'normal'}">${esc(t)}</span>` }
      h += o + '<div class="fx"></div></figure>'; continue }
    if (b.t === 'w') { h += `<div class="wid-slot" data-wid="${b.kind}"></div>`; continue }
    if (b.t === 'deco' || b.t === 'ov') continue;
    const cls = BT[b.t] || 's-p', styled = !['h1', 'h2', 'h3', 'kicker', 'sub', 'boxh', 'glowh'].includes(b.t);
    let inner = '';
    b.w.forEach(([i, g], k) => { const w = p.words[i]; let sp = wordSpan(i, w, styled);
      if (b.t === 'opt' && k === 0) { inner += `<b class="lt" data-w="${i}">${esc(w[0])}</b><span>`; return }
      inner += (k && !g && b.t !== 'chips' && !(b.t === 'opt' && k === 1) ? ' ' : '') + sp });
    if (b.t === 'opt') inner += '</span>';
    if (b.t === 'ans') { const txt = b.w.map(([i]) => p.words[i][0]).join(' '); const m = txt.match(/Response:\s*([ABC])/);
      h += `<div class="s-ans" data-correct="${m ? m[1] : ''}"><span class="hint">Tap the answer you would choose.</span><div class="rev">${inner}</div></div>`; continue }
    const tag = b.t.startsWith('h') && b.t.length === 2 ? b.t : (b.t === 'p' || b.t === 'li' ? 'p' : b.t === 'opt' ? 'button' : 'div');
    const who = b.who && b.t === 'q' ? `<span class="who">${esc((CH[chOf(P)].voices[b.who] || {}).name || '')}</span>` : '';
    const n = b.t === 'step' ? `<b class="n">${b.n}</b>` : '';
    const tl = b.t === 'tl' ? `<span class="dot"></span><b class="tlname">${{g: 'GREEN', y: 'YELLOW', r: 'RED'}[b.c]}</b>` : '';
    h += `<${tag} class="${cls}"${b.who ? ` data-who="${b.who}"` : ''}${b.c ? ` data-c="${b.c}"` : ''}>${who}${n}${tl}${b.t === 'step' || b.t === 'tl' ? `<span>${inner}</span>` : inner}</${tag}>`;
  }
  if (ACTLINK[P]) h += `<div class="wid trylink"><h4>✨ Try it: ${esc(actName(ACTLINK[P]))}</h4><p>${esc((ACTS.info[ACTLINK[P]] || [, ''])[1])}</p><button class="btn pink" data-go="${ACTLINK[P]}">Open the activity</button></div>`;
  d.innerHTML = h;
  $$('.wid-slot', d).forEach(s => s.replaceWith(widget(s.dataset.wid, P)));
  return d;
}
/* roleplay options in story layout: choose, then reveal the book's answer */
document.addEventListener('click', e => {
  const o = e.target.closest('.s-opt'); if (!o) return; e.stopPropagation();
  let a = o.nextElementSibling; while (a && !a.classList.contains('s-ans')) a = a.nextElementSibling; if (!a) return;
  const sibs = []; let s = a.previousElementSibling; while (s && s.classList.contains('s-opt')) { sibs.push(s); s = s.previousElementSibling }
  const L = ($('.lt', o) || {}).textContent || ''; const ok = L === a.dataset.correct;
  sibs.forEach(x => x.classList.remove('pick', 'good', 'meh')); o.classList.add('pick', ok ? 'good' : 'meh');
  a.classList.add('open'); $('.hint', a).textContent = ok ? 'Great choice!' : 'Good try. Here is what helps most:'; S.unlock(); ok ? S.chime(880) : S.tone(440, .2, 'sine', .03);
}, true);

/* ---------- in-page widgets ---------- */
const MOODS = [['Angry', '#e0463c', 'Red'], ['Content', '#f2a63b', 'Yellow'], ['Happy', '#4caf6a', 'Green'], ['Sad', '#4f86c6', 'Blue'], ['Drained', '#8e8a96', 'Grey'], ['Afraid', '#7d4fa8', 'Purple']];
const MOODMSG = {Angry: 'Anger is a signal that something matters to you. Try a slow breath before you act.', Content: 'Content means "I\'m okay right now". That is worth noticing.',
  Happy: 'Lovely! What made today feel good? Remember it for tougher days.', Sad: 'Sad days happen to everyone. Being gentle with yourself helps. You could talk to someone you trust.',
  Drained: 'Feeling drained is your mind asking for rest. Sleep, water and quiet time help.', Afraid: 'Fear can feel big. Naming it is brave. Share it with a trusted adult or friend.'};
const QUIZ = [['Your friend tells you a secret. You…', ['Tell only one more person. Not a big deal, right?', 'Keep it locked. A pinky promise means pinky promise.', 'Forget the secret and change the topic next time.']],
  ['Your BFF cancels last-minute plans. You…', ['Ignore her and don’t talk for two days.', 'Ask her if everything’s okay, then share how you felt.', 'Feel bad but pretend it doesn’t matter.']],
  ['A classmate is being bullied. Your friend is laughing. You…', ['Join in. You don’t want to feel left out.', 'Tell your friend it’s not cool. Help the classmate.', 'Stay silent. It’s not your problem.']],
  ['Your friend scored better on a test. You…', ['Say “It’s luck!” but feel jealous inside.', 'Say “Slay queen! Let’s treat you today!”', 'Say nothing. Meh.']]];
const QRES = {A: ['Hmm, Friendship Zoneship Alert!', 'You care, but sometimes feelings slip through. Try being more aware of how your actions affect others.'],
  B: ['You’re a Friendship Queen! 👑', 'Loyal, honest, kind. Keep slaying it with your warmth.'], C: ['Time for a Friendship Glow-Up!', 'You might be protecting yourself, but it’s okay to open up and grow. Friends aren’t mind-readers!']};
function widget(kind, P) {
  const d = document.createElement('div'); d.className = 'wid'; d.dataset.kind = kind;
  if (kind === 'moodmeter') {
    d.innerHTML = `<h4>Gigi's Mood Meter</h4><p>Which colour matches you right now? Tap one.</p><div class="meter">${MOODS.map(([m, c, n]) => `<button style="background:${c};color:${c}" data-m="${m}"><span style="color:#fff">${m}</span><span style="color:#fff;opacity:.8">${n}</span></button>`).join('')}</div><div class="msg" aria-live="polite"></div>`;
    d.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; $$('[data-m]', d).forEach(x => x.setAttribute('aria-pressed', x === b)); $('.msg', d).textContent = MOODMSG[b.dataset.m]; S.unlock(); S.chime(700) });
  } else if (kind === 'try-color') {
    d.innerHTML = `<h4>Try it: Color My Mood</h4><p>Colour your day in four slices and make a mood card. It is saved privately in your profile.</p><button class="btn pink" data-go="mood">Open the activity</button>`;
  } else if (kind === 'breath') {
    d.innerHTML = `<h4>Breathe with Gigi · 4-4-4</h4><p>Follow the bubble. Breathe in as it grows, hold, then breathe out. Three rounds.</p><div class="breath"><div class="orb" aria-live="polite">Ready?<small>tap start</small></div><button class="btn teal" data-b="go">Start</button></div>`;
    d.addEventListener('click', e => { if (e.target.closest('[data-b]')) breathe(d) });
  } else if (kind === 'hz') {
    d.innerHTML = `<h4>Listen: 432 Hz calm tone</h4><p>Put the volume low, close your eyes and listen for 30 seconds.</p><div class="hz"><button class="btn teal" data-h="1">Play</button><div class="viz">${'<span></span>'.repeat(14)}</div></div>`;
    d.addEventListener('click', e => { if (e.target.closest('[data-h]')) hz(d) });
  } else if (kind === 'quiz') {
    const ans = (store.quiz || []).slice(); let q = Math.min(ans.length, 3);
    const draw = () => {
      if (ans.length === 4 && ans.every(Boolean)) { const cnt = {A: 0, B: 0, C: 0}; ans.forEach(a => cnt[a]++); const top = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
        d.innerHTML = `<h4>Your result: Mostly ${top}’s</h4><div class="qres"><b>${QRES[top][0]}</b><p>${QRES[top][1]}</p></div><p style="font-size:13.5px">Your answers: ${ans.join(' · ')}. Saved privately in your profile.</p><button class="btn ghost" data-q="redo">Take it again</button>`; return }
      const [qt, opts] = QUIZ[q];
      d.innerHTML = `<h4>Are You a Good Friend?</h4><p>Question ${q + 1} of 4 · answer honestly, bestie. No one’s judging!</p><div class="qq">${esc(qt)}</div><div class="qopts">${opts.map((o, i) => `<button data-a="${'ABC'[i]}" aria-pressed="${ans[q] === 'ABC'[i]}"><b class="lt l${i}">${'ABC'[i]}</b>${esc(o)}</button>`).join('')}</div><div class="qdots">${QUIZ.map((_, i) => `<i class="${ans[i] ? 'on' : ''}${i === q ? ' cur' : ''}"></i>`).join('')}</div>`;
    };
    d.addEventListener('click', e => { S.unlock();
      if (e.target.closest('[data-q=redo]')) { ans.length = 0; q = 0; store.quiz = []; save(); return draw() }
      const b = e.target.closest('[data-a]'); if (!b) return; ans[q] = b.dataset.a; store.quiz = ans.slice(); save(); S.tone(600 + q * 120, .15, 'sine', .04);
      b.setAttribute('aria-pressed', true); setTimeout(() => { q = Math.min(q + 1, 3); if (ans.length === 4) { S.chime(); } draw() }, 350) });
    draw();
  } else if (kind === 'mybubble') {
    const words = store.bubble || ['My secrets', 'My feelings', 'My decisions', 'My body', 'My space'];
    const draw = () => { d.innerHTML = `<h4>Build your bubble</h4><p>Gigi's bubble holds the things that are hers to protect. Tap a word to remove it, or add your own.</p>
      <div class="bub"><div class="ring"></div>${words.map((w, i) => { const a = i / words.length * Math.PI * 2 - Math.PI / 2, r = words.length > 1 ? 34 : 0; return `<button data-i="${i}" style="left:${50 + r * Math.cos(a)}%;top:${50 + r * Math.sin(a)}%">${esc(w)}</button>` }).join('')}<span class="you">YOU</span></div>
      <div class="addrow"><input type="text" maxlength="24" placeholder="My…" aria-label="Add to your bubble"><button class="btn" data-add>Add</button></div><p style="font-size:13.5px;margin-top:8px"><b>Outside the bubble:</b> “You can ask. But I can say NO.”</p>` };
    d.addEventListener('click', e => { S.unlock(); const b = e.target.closest('[data-i]'); if (b) { words.splice(+b.dataset.i, 1); store.bubble = words; save(); S.pop(); return draw() }
      if (e.target.closest('[data-add]')) { const v = $('input', d).value.trim(); if (!v || words.length >= 9) return; words.push(v); store.bubble = words; save(); S.chime(); draw() } });
    draw();
  } else if (kind === 'scenes') {
    const st = storyPage(PG[P]); st.classList.add('insheet'); d.appendChild(st);
  }
  return d;
}
function breathe(d) {
  const orb = $('.orb', d), btn = $('[data-b]', d); if (d._run) { d._run = 0; clearTimeout(d._t); orb.className = 'orb'; orb.innerHTML = 'Ready?<small>tap start</small>'; btn.textContent = 'Start'; return }
  S.unlock(); pauseNarr(); d._run = 1; btn.textContent = 'Stop'; let round = 0, phase = 0;
  const P = [['Breathe in', 'like smelling hot chai', 1, 392], ['Hold', 'balance a book on your head', 1, 0], ['Breathe out', 'like blowing a soap bubble', 0, 294]];
  const step = n => { if (!d._run) return; const [a, b, big, f] = P[phase]; orb.classList.toggle('big', !!big); orb.innerHTML = `${a}<small>${b} · ${n}</small>`;
    if (n === 4 && f) S.tone(f, 3.8, 'sine', .025);
    if (n > 1) d._t = setTimeout(() => step(n - 1), 1000);
    else d._t = setTimeout(() => { phase = (phase + 1) % 3; if (!phase) round++; if (round >= 3) { d._run = 0; orb.className = 'orb'; orb.innerHTML = 'Well done<small>notice your shoulders</small>'; btn.textContent = 'Again'; S.chime(); return } step(4) }, 1000) };
  step(4);
}
let hzNode = null;
function hz(d) {
  S.unlock(); const btn = $('[data-h]', d), bars = $$('.viz span', d);
  if (hzNode) { hzNode.stop(); hzNode = null; btn.textContent = 'Play'; bars.forEach(b => b.style.height = '20%'); return }
  pauseNarr(); const c = S.ctx; if (!c) return; const g = c.createGain(); g.gain.value = 0; g.connect(c.destination); g.gain.linearRampToValueAtTime(.06, c.currentTime + 1.5);
  const os = [[432, 1], [216, .5], [648, .15]].map(([f, v]) => { const o = c.createOscillator(), og = c.createGain(); o.frequency.value = f; og.gain.value = v; o.connect(og).connect(g); o.start(); return o });
  const t = setInterval(() => bars.forEach((b, i) => b.style.height = (25 + 60 * Math.abs(Math.sin(Date.now() / 600 + i * .5))) + '%'), 120);
  const auto = setTimeout(() => hzNode && hz(d), 30000);
  hzNode = {stop() { clearInterval(t); clearTimeout(auto); g.gain.linearRampToValueAtTime(0, c.currentTime + .8); setTimeout(() => os.forEach(o => o.stop()), 900) }};
  btn.textContent = 'Stop';
}
function sheet(node) {
  const s = document.createElement('div'); s.className = 'sheet'; s.innerHTML = '<div class="card" role="dialog" aria-modal="true"><button class="x" aria-label="Close">×</button></div>';
  $('.card', s).appendChild(node); document.body.appendChild(s);
  const close = () => { s.remove(); if (hzNode) { hzNode.stop(); hzNode = null } };
  s.addEventListener('click', e => { if (e.target === s || e.target.closest('.x')) close() }); $('.x', s).focus(); return close;
}

/* ---------- narration (off until the reader presses Listen) ---------- */
const audio = new Audio(); audio.preload = 'none';
let TM = {}, narrP = null, playing = false, raf = 0, lastW = null, wantPlay = false;
const TMC = {};
const loadTiming = P => { if (TM[P]) return Promise.resolve(TM[P]); const n = chOf(P);
  const chp = TMC[n] || (TMC[n] = fetch(`audio/t${n}.json`, {cache: 'no-cache'}).then(r => r.ok ? r.json() : {}).catch(() => ({})));
  return chp.then(all => all[P] || (all._pk ? null : fetch(`audio/p${P}.json`).then(r => r.ok ? r.json() : null).catch(() => null))).then(j => { if (j && !TM[P]) { j.words.sort((a, b) => a[1] - b[1]); TM[P] = j } return TM[P] || null }) };
const AU = {};
/* audio is shipped as one pack per chapter (audio/a{n}.mp3 = the page mp3s back to back, byte index in t{n}.json "_pk");
   a page is fetched with a Range request, or sliced from the whole pack if the server ignores Range */
const PK = {};
const audioURL = P => AU[P] || (AU[P] = (async () => { const n = chOf(P); await loadTiming(P); const all = await TMC[n]; const e = all && all._pk && all._pk[P];
  if (!e) { const b = await fetch(`audio/p${P}.mp3`).then(r => r.blob()); return URL.createObjectURL(b) }
  const [o, l] = e, url = `audio/a${n}.mp3`; let b;
  if (PK[n]) b = (await PK[n]).slice(o, o + l);
  else { const r = await fetch(url, {headers: {Range: `bytes=${o}-${o + l - 1}`}});
    if (r.status === 206) b = await r.blob();
    else { PK[n] = r.blob(); b = (await PK[n]).slice(o, o + l) } }
  return URL.createObjectURL(new Blob([b], {type: 'audio/mpeg'})) })().catch(e => { delete AU[P]; throw e }));
function setNow(html) { $('#now').innerHTML = html }
function hl(P, id) {
  if (lastW) $$(`[data-p="${lastW[0]}"] [data-w="${lastW[1]}"]`).forEach(e => e.classList.remove('on'));
  lastW = id == null ? null : [P, id];
  if (id == null) return;
  const els = $$(`#app [data-p="${P}"] [data-w="${id}"]`); els.forEach(e => e.classList.add('on'));
  const e = els.find(x => x.offsetParent); if (e) { const r = e.getBoundingClientRect(), bar = $('#player').offsetHeight; if (r.top < 70 || r.bottom > innerHeight - bar - 16) e.scrollIntoView({block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'}) }
  const p = PG[P], w = p && p.words[id]; if (w) trigger(P, w[0], e);
}
function tick() {
  const j = TM[narrP]; if (!j) return;
  const t = audio.currentTime, W = j.words; let lo = 0, hi = W.length - 1, k = -1;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (W[m][1] <= t) { k = m; lo = m + 1 } else hi = m - 1 }
  const id = k >= 0 && t <= W[k][2] + .35 ? W[k][0] : null;
  if (id != null && (!lastW || lastW[1] !== id || lastW[0] !== narrP)) hl(narrP, id);
  const sg = j.segs.find(s => t >= s.t0 && t <= s.t1 + .3);
  if (sg) { const s = PG[narrP].segs[sg.i], v = CH[chOf(narrP)].voices[s.v]; setNow(`<b>${esc(v.name)}</b>${store.cues ? ` · <i>[${esc(s.cue)}]</i>` : ''}`) }
  raf = requestAnimationFrame(tick);
}
async function playPage(P, fromT = 0) {
  S.unlock(); narrP = P; wantPlay = true; const j = await loadTiming(P);
  if (!j) { setNow('Narration for this page is not available yet.'); return nextAfter(P) }
  if (audio.dataset.p !== String(P)) { audio.src = await audioURL(P); audio.dataset.p = P; audio.load() }
  audio.playbackRate = store.rate;
  if (audio.readyState < 1) await new Promise(r => { audio.addEventListener('loadedmetadata', r, {once: true}); setTimeout(r, 4000) });
  try { audio.currentTime = fromT } catch (e) {}
  try { await audio.play() } catch (e) { setNow('Tap Listen to start the narration.'); playing = false; wantPlay = false; btnState(); return }
  playing = true; btnState(); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
}
function nextAfter(P) {
  const v = views[vi], k = v.indexOf(P);
  if (k >= 0 && k < v.length - 1) return playPage(v[k + 1]);
  if (!store.turn) { playing = false; wantPlay = false; btnState(); return }
  if (vi < views.length - 1) turn(1, {auto: true}).then(() => { if (wantPlay) setTimeout(() => wantPlay && playPage(views[vi][0]), 500) });
  else { playing = false; wantPlay = false; btnState(); setTimeout(() => go(`c${CHAP}-acts`), 1200) }
}
audio.addEventListener('ended', () => { cancelAnimationFrame(raf); hl(null, null); setNow(''); if (wantPlay) nextAfter(narrP) });
function pauseNarr() { wantPlay = false; audio.pause(); playing = false; cancelAnimationFrame(raf); setNow(''); btnState() }
function btnState() { $('#pt').textContent = playing ? 'Pause' : 'Listen';
  $('#pi').innerHTML = playing ? '<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>' : '<path d="M3 10v4h4l5 4V6L7 10H3zm13.5 2a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/>' }
$('#play').addEventListener('click', () => {
  if (route !== 'read') { const P = store.pageOf[CHAP] || ORD[CHAP][0]; go('p-' + P); setTimeout(() => playPage(views[vi][0]), 350); return }
  if (playing) return pauseNarr();
  const v = views[vi];
  if (narrP && v.includes(narrP) && audio.currentTime > 0 && !audio.ended) { wantPlay = true; audio.play().then(() => { playing = true; btnState(); raf = requestAnimationFrame(tick) }) }
  else playPage(v[0]);
});

/* ---------- reader rendering ---------- */
function pageWidth(n) {
  const cs = getComputedStyle(app), padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
  const avail = Math.max(240, app.clientWidth - padX - 8), hFit = (innerHeight - 170) * PW / PH;
  if (n === 2 || spreadNow) return Math.floor(Math.max(Math.min(avail / 2, hFit, 640), 330));
  return Math.floor(Math.min(avail, Math.max(Math.min(hFit, 680), Math.min(560, avail))));
}
function renderView(i) {
  const v = views[i], frag = document.createElement('div');
  if (layoutNow === 'book') {
    frag.className = 'spread' + (spreadNow && v.length === 1 ? ' solo' : ''); const pw = pageWidth(v.length);
    v.forEach(P => frag.appendChild(bookPage(PG[P], pw)));
  } else { frag.className = 'storywrap'; v.forEach(P => frag.appendChild(storyPage(PG[P]))) }
  return frag;
}
function attachFx(root) {
  $$('.bpage', root).forEach(b => startFx(b, +b.dataset.p, 'book'));
  $$('.story:not(.fixed)', root).forEach(s => startFx(s, +s.dataset.p, 'story'));
}
function show(i, opts = {}) {
  vi = Math.max(0, Math.min(views.length - 1, i)); clearFx(); S.stopAmb();
  if (!opts.keepAudio && playing) pauseNarr();
  const v = views[vi]; store.pageOf[CHAP] = v[0]; v.forEach(P => store.read[P] = 1);
  const r = resolveLayout(); layoutNow = r.L; spreadNow = r.spread;
  app.className = 'stage reading ' + layoutNow; app.innerHTML = '';
  const el = renderView(vi); app.appendChild(el); attachFx(el);
  app.insertAdjacentHTML('beforeend', `<button class="edge prev" aria-label="Previous page"${vi === 0 ? ' disabled' : ''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M15 5l-7 7 7 7"/></svg></button><button class="edge next" aria-label="${vi === views.length - 1 ? 'Finish chapter' : 'Next page'}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M9 5l7 7-7 7"/></svg></button>`);
  if (!opts.noScroll) window.scrollTo({top: 0});
  const amb = FX[v[0]] && FX[v[0]].sound; if (amb) setTimeout(() => S.ambient(amb), 400);
  const o = ORD[CHAP];
  $('#pgl').textContent = v.length === 2 ? `Pages ${o.indexOf(v[0]) + 1}–${o.indexOf(v[1]) + 1} / ${o.length}` : `Page ${o.indexOf(v[0]) + 1} / ${o.length}`;
  $('#prev').disabled = vi === 0;
  $('#crumb').textContent = `${chName(CHAP)} · ${PG[v[0]].title}`; if (CB(CHAP + 1) && vi >= views.length - 2) ensureCh(CHAP + 1);
  const want = 'p-' + v[0]; store.last = want; store.lastRead = want; save(); if (location.hash !== '#' + want) history.replaceState(null, '', '#' + want);
  progress(); layoutButtons();
  if (lastW && v.includes(lastW[0])) hl(lastW[0], lastW[1]);
}

/* ---------- page turning: buttons, keys, swipe and drag ---------- */
let turning = null;
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
function makeTurn(dir) {
  const ni = vi + dir; if (ni < 0 || ni >= views.length) return null;
  const cur = views[vi], nxt = views[ni];
  if (layoutNow === 'story') {
    const old = $('.storywrap', app), nw = renderView(ni), box = document.createElement('div'); box.className = 'turnbox';
    old.replaceWith(box); box.append(nw, old);
    return {ni, set(p) { old.style.transform = `translateX(${-dir * p * 60}%)`; old.style.opacity = 1 - p; nw.style.transform = `translateX(${dir * (1 - p) * 60}%)`; nw.style.opacity = p }};
  }
  const sp = $('.spread', app);
  if (cur.length === 2 && nxt.length === 2) {
    const pages = $$('.bpage', sp), pw = pages[0].offsetWidth;
    sp.classList.add('turning');
    const leaf = document.createElement('div'); leaf.className = 'leaf' + (dir > 0 ? ' r' : ' l'); leaf.style.width = pw + 'px'; leaf.style.left = dir > 0 ? pw + 'px' : '0'; leaf.style.height = pages[0].offsetHeight + 'px';
    const front = document.createElement('div'), back = document.createElement('div'); front.className = 'face front'; back.className = 'face back';
    if (dir > 0) { const under = bookPage(PG[nxt[1]], pw); sp.replaceChild(under, pages[1]); front.appendChild(pages[1]); back.appendChild(bookPage(PG[nxt[0]], pw)) }
    else { const under = bookPage(PG[nxt[0]], pw); sp.replaceChild(under, pages[0]); front.appendChild(pages[0]); back.appendChild(bookPage(PG[nxt[1]], pw)) }
    front.insertAdjacentHTML('beforeend', '<i class="shade"></i>'); back.insertAdjacentHTML('beforeend', '<i class="shade"></i>');
    leaf.append(front, back); sp.appendChild(leaf);
    const fs = $('.shade', front), bs = $('.shade', back);
    return {ni, set(p) { leaf.style.transform = `rotateY(${-dir * 180 * p}deg)`; fs.style.opacity = p * .55; bs.style.opacity = (1 - p) * .55 }};
  }
  // single page (phone/tablet book layout, or the solo first/last page)
  const nw = renderView(ni), box = document.createElement('div'); box.className = 'turnbox';
  sp.replaceWith(box);
  if (dir > 0) { box.append(nw, sp); sp.style.transformOrigin = 'left center'; sp.classList.add('flipping'); sp.insertAdjacentHTML('beforeend', '<i class="shade"></i>'); const sh = $(':scope>.shade', sp);
    return {ni, set(p) { sp.style.transform = `perspective(2400px) rotateY(${-100 * p}deg)`; sp.style.opacity = 1 - Math.max(0, p - .55) * 2.2; sh.style.opacity = p * .5 }} }
  box.append(sp, nw); nw.style.transformOrigin = 'left center'; nw.classList.add('flipping');
  return {ni, set(p) { nw.style.transform = `perspective(2400px) rotateY(${-100 * (1 - p)}deg)`; nw.style.opacity = Math.min(1, .2 + p * 1.4) }};
}
function animateTurn(t, from, to, ms) {
  return new Promise(res => { const t0 = performance.now(), go = now => { const k = Math.min(1, (now - t0) / ms), p = from + (to - from) * ease(k); t.set(p); if (k < 1) requestAnimationFrame(go); else res() }; requestAnimationFrame(go) });
}
async function turn(dir, opts = {}) {
  if (turning) return; closePop();
  if (vi + dir >= views.length) { if (dir > 0) { pauseNarr(); go(afterSection(CHAP)) } return }
  if (vi + dir < 0) return;
  if (!opts.auto && playing) pauseNarr();
  const t = makeTurn(dir); if (!t) return; turning = t; S.page();
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  await animateTurn(t, opts.from || 0, 1, reduce ? 1 : layoutNow === 'story' ? 320 : 760);
  turning = null; show(t.ni, {keepAudio: opts.auto});
}
$('#prev').addEventListener('click', () => route === 'read' && turn(-1));
$('#next').addEventListener('click', () => { if (route !== 'read') return go('p-' + (store.pageOf[CHAP] || ORD[CHAP][0])); turn(1) });
app.addEventListener('click', e => { const b = e.target.closest('.edge'); if (b) { e.stopPropagation(); turn(b.classList.contains('next') ? 1 : -1) } }, true);
addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || route !== 'read') return;
  if (e.key === 'ArrowRight') turn(1); if (e.key === 'ArrowLeft') turn(-1);
  if (e.code === 'Space' && !/BUTTON/.test(e.target.tagName)) { e.preventDefault(); $('#play').click() } if (e.key === 'Escape') closePop() });
// drag to turn (book) and swipe (story)
let drag = null, suppressClick = false;
app.addEventListener('pointerdown', e => { if (route !== 'read' || turning || e.button > 0 || e.target.closest('button,input,textarea,select,.wid,.sheet,.edge')) return;
  drag = {x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId, live: null} });
app.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.live) { if (Math.abs(dx) < 14 || Math.abs(dx) < Math.abs(dy) * 1.3) { if (Math.abs(dy) > 20) drag = null; return }
    const dir = dx < 0 ? 1 : -1; if (vi + dir < 0 || vi + dir >= views.length) { drag = null; return }
    if (playing) pauseNarr(); const t = makeTurn(dir); if (!t) { drag = null; return } drag.live = t; drag.dir = dir; turning = t; S.page();
    drag.w = layoutNow === 'story' ? app.clientWidth * .8 : ($('.bpage', app) || app).offsetWidth * 1.5; try { app.setPointerCapture(e.pointerId) } catch (er) {} }
  drag.p = Math.max(0, Math.min(1, -dx * drag.dir / drag.w)); drag.live.set(drag.p); drag.lastX = e.clientX; drag.lastT = performance.now() });
const endDrag = async e => { if (!drag) return; const d = drag; drag = null; if (!d.live) return; suppressClick = true; setTimeout(() => suppressClick = false, 50);
  const v = (d.lastX - d.x) / Math.max(1, d.lastT - d.t) * -d.dir; const commit = d.p > .35 || v > .45;
  await animateTurn(d.live, d.p, commit ? 1 : 0, 380); turning = null; show(commit ? d.live.ni : vi, {noScroll: !commit}) };
app.addEventListener('pointerup', endDrag); app.addEventListener('pointercancel', endDrag);

function progress() { const o = ORD[CHAP] || []; const n = o.filter(p => store.read[p]).length; $('#progbar').style.width = (o.length ? n / o.length * 100 : 0) + '%' }
function layoutButtons() { const pref = innerWidth < 760 ? (store.layoutMobile || 'auto') : (store.layout || 'auto'); $$('.seg .ib').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === pref)); $('#smaller').disabled = $('#bigger').disabled = layoutNow !== 'story' }
function relayout() { if (route !== 'read') return; const r = resolveLayout(); if (r.L === layoutNow && r.spread === spreadNow && layoutNow === 'story') return;
  if (r.L === layoutNow && r.spread === spreadNow && layoutNow === 'book') {
    const bp = $('.bpage', app), want = pageWidth(views[vi] ? views[vi].length : 1);
    if (bp && Math.abs(bp.offsetWidth - want) <= 4) return;
    show(vi, {keepAudio: true, noScroll: true}); return;
  }
  const P = views[vi][0]; spreadNow = r.spread; views = buildViews(r.spread); vi = Math.max(0, views.findIndex(v => v.includes(P))); show(vi, {keepAudio: true, noScroll: true}) }
$$('.seg .ib').forEach(b => b.addEventListener('click', () => { if (innerWidth < 760) store.layoutMobile = b.dataset.l; else store.layout = b.dataset.l; save(); const r = resolveLayout(); layoutNow = ''; spreadNow = r.spread; views = buildViews(r.spread); const P = store.pageOf[CHAP]; vi = Math.max(0, views.findIndex(v => v.includes(P))); if (route === 'read') show(vi, {keepAudio: true}); layoutButtons() }));
$('#smaller').addEventListener('click', () => { store.fs = Math.max(15, store.fs - 2); save(); $$('.story').forEach(s => s.style.setProperty('--fs', store.fs + 'px')) });
$('#bigger').addEventListener('click', () => { store.fs = Math.min(26, store.fs + 2); save(); $$('.story').forEach(s => s.style.setProperty('--fs', store.fs + 'px')) });
$('#rate').value = String(store.rate); $('#rate').addEventListener('change', e => { store.rate = +e.target.value; audio.playbackRate = store.rate; save() });
const tog = (id, key, fn) => { const b = $(id); b.setAttribute('aria-pressed', !!store[key]); b.addEventListener('click', () => { store[key] = !store[key]; save(); b.setAttribute('aria-pressed', !!store[key]); fn && fn() }) };
tog('#turn', 'turn'); tog('#sfx', 'sfx', () => { S.unlock(); if (!store.sfx) S.stopAmb(); else if (route === 'read') { const a = FX[views[vi][0]] && FX[views[vi][0]].sound; a && S.ambient(a) } });
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(relayout, 200) });

/* tap a word: glossary or read from here; hotspots open in-page interactives */
let popEl = null;
const closePop = () => { if (popEl) { popEl.remove(); popEl = null } };
app.addEventListener('click', e => {
  if (suppressClick) { e.preventDefault(); e.stopPropagation(); return }
  const g0 = e.target.closest('[data-go]'); if (g0) return go(g0.dataset.go);
  const hot = e.target.closest('.hot');
  if (hot) { pauseNarr(); S.unlock(); if (hot.dataset.wid === 'try-color') return go('mood'); sheet(widget(hot.dataset.wid, +hot.closest('[data-p]').dataset.p)); return }
  const w = e.target.closest('[data-w]'); if (!w || w.closest('.s-opt') || w.closest('.sheet')) return closePop();
  const pg = w.closest('.bpage[data-p],.story[data-p]'); if (!pg) return closePop(); const P = +pg.dataset.p, id = +w.dataset.w;
  closePop();
  const g = w.dataset.g; const r = w.getBoundingClientRect();
  const d = document.createElement('div'); d.className = 'pop'; d.setAttribute('role', 'dialog');
  d.innerHTML = (g ? `<b>${esc(GL[g][0])}</b><div class="say">${esc(GL[g][1])}</div><p>${esc(GL[g][2])}</p>` : '') + `<div class="row"><button data-a="from">Listen from here</button>${g ? '<button data-a="hear">Hear the word</button>' : ''}</div>`;
  document.body.appendChild(d); popEl = d;
  const W = d.offsetWidth, H = d.offsetHeight; let top = r.bottom + 8; if (top + H > innerHeight - 110) top = Math.max(8, r.top - H - 8);
  d.style.top = top + 'px'; d.style.left = Math.min(Math.max(12, r.left + r.width / 2 - W / 2), innerWidth - W - 12) + 'px';
  d.addEventListener('click', async ev => { const a = ev.target.closest('[data-a]'); if (!a) return; closePop();
    const j = await loadTiming(P); if (!j) return; const hit = j.words.find(x => x[0] === id) || j.words.find(x => x[0] > id);
    if (a.dataset.a === 'from') playPage(P, hit ? Math.max(0, hit[1] - .05) : 0);
    else if (hit) { pauseNarr(); narrP = P; if (audio.dataset.p !== String(P)) { audio.src = await audioURL(P); audio.dataset.p = P; audio.load() } if (audio.readyState < 1) await new Promise(r => { audio.addEventListener('loadedmetadata', r, {once: true}); setTimeout(r, 4000) }); audio.currentTime = hit[1]; audio.play(); const stop = hit[2] + .1; const iv = setInterval(() => { if (audio.currentTime >= stop) { audio.pause(); clearInterval(iv) } }, 30) } });
  $('button', d).focus({preventScroll: true});
});
document.addEventListener('click', e => { if (popEl && !popEl.contains(e.target) && !e.target.closest('[data-w]')) closePop() }, true);

/* ---------- screens ---------- */
function collectKeepsakes() {
  const keep = collectKeepsakes();
  return keep;
}
function chapterProgress(n) { const o = ORD[n] || []; return o.length ? Math.round(o.filter(p => store.read[p]).length / o.length * 100) : 0 }
function home() {
  route = 'home'; app.className = 'stage'; $('#crumb').textContent = 'A Modern Girl’s Guide to Growing Up'; $('#progbar').style.width = '0';
  const tot = CHS.reduce((a, c) => a + ORD[c.n].length, 0), rd = CHS.reduce((a, c) => a + ORD[c.n].filter(p => store.read[p]).length, 0), bd = STORY_CH.reduce((a, c) => a + c.acts.filter(k => store.done[k]).length, 0);
  const earned = Object.keys(store.earned || {}).length, name = readerName(), keep = collectKeepsakes();
  const card = c => { const pr = chapterProgress(c.n); return `<button class="chcard${c.kind ? ' ' + c.kind : ''}" data-go="c${c.n}"><div class="pic"><img src="${c.hero}" alt=""></div><div class="tx"><span class="k">${chName(c.n)}</span><h2>${esc(c.title)}</h2><p>${esc(c.sub)}</p>
    <div class="bar"><i style="width:${pr}%"></i></div><small>${pr ? (pr === 100 ? 'Finished · ' : pr + '% read · ') : ''}${ORD[c.n].length} pages${c.acts.length ? ` · ${c.acts.filter(k => store.done[k]).length}/${c.acts.length} activities` : ''}</small></div></button>` };
  app.innerHTML = `<section class="screen"><div class="libhead"><h1>${name ? `Hi ${esc(name)}! ` : ''}The Awkward Age</h1><p>A modern girl’s guide to growing up. Read along with Gigi, tap words to hear them, and try the activities after each chapter.</p>
  <div class="libstats"><span><b>${rd}</b>/${tot} pages read</span><span><b>${bd}</b>/20 activities</span><button class="pill" data-go="profile">🏅 <b>${earned}</b> badges</button></div></div>
  <div class="chgrid">${CHS.map(card).join('')}</div>
  ${keep.length ? `<h3 class="th" style="margin-top:28px">My keepsakes</h3><div class="kgrid">${keep.map(([i, t, d, g]) => `<button class="tool" data-go="${g}"><b>${i} ${esc(t)}</b><span>${esc(d)}</span></button>`).join('')}</div>` : ''}</section>`;
  store.last = 'home'; save();
}
function chapterIntro(n) {
  route = 'chapter'; CHAP = n; const c = CB(n); app.className = 'stage'; const pr = chapterProgress(n);
  app.innerHTML = `<section class="screen"><button class="back" data-go="home">← All chapters</button><div class="hero"><div class="txt"><div class="k">${chName(n)}</div><h1>${esc(c.title)}</h1>
  <p><b>${esc(c.sub)}.</b> ${esc(c.blurb)}</p><p style="font-style:italic;color:#e41e66">“${esc(c.quote)}”</p>
  <div class="choices"><button class="btn" data-s="read">${pr ? 'Continue reading' : 'Start reading'}</button><button class="btn ghost" data-s="listen"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M3 10v4h4l5 4V6L7 10H3zm13.5 2a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4z"/></svg>Read to me</button>${c.acts.length ? `<button class="btn ghost" data-go="c${n}-acts">Activities</button>` : ''}</div>
  <p style="font-size:13px;color:#6c6178;margin-top:14px">${ORD[n].length} pages · about ${c.mins} minutes with narration${c.acts.length ? ` · ${c.acts.length} activities` : ''}</p></div>
  <div class="pic"><img src="${c.hero}" alt="${esc(c.heroAlt)}"><div class="fx"></div></div></div></section>`;
  const f = $('.hero .fx', app); AMB.sparkles({place: (x, y) => ({el: f, l: x, t: y, k: 1}), timers: []}, [[8, 12], [90, 20], [60, 80], [20, 70], [85, 60]]);
  $('#crumb').textContent = `${chName(n)} · ${c.title}`; progress(); store.last = 'c' + n; save(); ensureCh(n);
  $$('[data-s]', app).forEach(b => b.addEventListener('click', () => { S.unlock(); const P = store.pageOf[n] || ORD[n][0]; go('p-' + P); if (b.dataset.s === 'listen') setTimeout(() => playPage(views[vi][0]), 350) }));
}
function teamPanel(sel) {
  route = 'team'; app.className = ''; sel = sel || CHAP;
  if (!CH[sel]) { app.innerHTML = '<p class="loadmsg">Loading script…</p>'; ensureCh(sel).then(() => route === 'team' && teamPanel(sel)); return }
  let rows = '';
  for (const P of ORD[sel]) for (const s of PG[P].segs) rows += `<tr><td>${sel}.${ORD[sel].indexOf(P) + 1}</td><td>${esc((CH[sel].voices[s.v] || {name: s.v}).name)}</td><td><i>[${esc(s.cue)}]</i></td><td>${esc(s.text.replace(/ (?=[,.?!;:”])/g, '').replace(/“ /g, '“'))}</td></tr>`;
  const cast = Object.values(CH[sel].voices).filter(v => PG[ORD[sel][0]] && Object.keys(CH[sel].voices).some(k => CH[sel].voices[k] === v && ORD[sel].some(P => PG[P].segs.some(s => s.v === k)))).map(v => `${esc(v.name)} = ${v.kokoro}`).join(', ');
  app.innerHTML = `<section class="screen"><button class="back" data-go="back">← Back</button><div class="panel"><h2>For the team</h2>
  <p class="lead">Settings for reviewing the prototype, and the emotion-cued narration script. Chapters 1–2 were scripted by hand; chapters 3 onward were scripted automatically and need a human review of speakers and cues.</p>
  <p><label><input type="checkbox" id="cues" ${store.cues ? 'checked' : ''}> Show the speaker and emotion cue under the player while narration plays</label></p>
  <p><label><input type="checkbox" id="motion" ${store.motion0 ? 'checked' : ''}> Turn off background animations (to compare)</label></p>
  <p><button class="btn ghost" id="reset">Reset my progress on this device</button></p>
  <h3 class="th">Voice cast (prototype)</h3><p style="font-size:14px">Open-source Kokoro model (Apache 2.0): ${cast}. The cues are written for a human voice artist or an expressive AI voice; the prototype voice only follows speed and pauses.</p>
  <h3 class="th">Swapping in final narration</h3><p style="font-size:14px">Page audio is packed per chapter in <code>audio/a{chapter}.mp3</code> (byte ranges in the <code>_pk</code> key of <code>audio/t{chapter}.json</code>; re-pack with <code>pack_audio.py</code>); word timings for a chapter live in <code>audio/t{chapter}.json</code> as <code>{page: {dur, segs, words: [[wordId, start, end], …]}}</code>. Replace the mp3 and that page's entry; highlighting follows the new audio.</p>
  <p><label><b>Chapter:</b> <select id="tch">${CHS.map(c => `<option value="${c.n}"${c.n === sel ? ' selected' : ''}>${chName(c.n)} · ${esc(c.title)}</option>`).join('')}</select></label></p><p><button class="btn ghost" id="copy">Copy script</button> <span id="copied" style="font-size:13px;color:#0faaa1"></span></p>
  <div class="scroll"><table class="stack" style="width:100%;border-collapse:collapse;font-size:14px"><thead><tr><th>Page</th><th>Voice</th><th>Cue</th><th>Line</th></tr></thead><tbody>${rows}</tbody></table></div></div></section>`;
  $('#tch').addEventListener('change', e => teamPanel(+e.target.value));
  $('#cues').addEventListener('change', e => { store.cues = e.target.checked; save() });
  $('#motion').addEventListener('change', e => { store.motion0 = e.target.checked; save() });
  $('#reset').addEventListener('click', () => { for (const k of Object.keys(store)) if (/^(st_|cele)/.test(k) || ['read', 'pageOf', 'done', 'moods', 'quiz', 'bubble', 'favTool', 'myline', 'istate', 'cycleLog', 'last', 'lastRead', 'earned', 'name'].includes(k)) delete store[k]; store.read = {}; store.pageOf = {}; store.done = {}; store.earned = {}; save(); $('#reset').textContent = 'Progress reset' });
  $('#copy').addEventListener('click', () => { const txt = $$('tbody tr', app).map(r => $$('td', r).map(t => t.textContent).join('\t')).join('\n'); navigator.clipboard.writeText(txt).then(() => $('#copied').textContent = 'Copied', () => $('#copied').textContent = 'Copy is blocked here; select the table instead.') });
  $('[data-go=back]').addEventListener('click', e => { e.stopPropagation(); go(store.lastNonTeam || 'home') }, true);
  $$('td,th', app).forEach(t => t.style.cssText = 'padding:6px 8px;border-bottom:1px solid #e6def0;text-align:left;vertical-align:top');
}
function contents() {
  const n = document.createElement('div'); let open = CB(CHAP) ? CHAP : 1;
  const draw = () => { n.innerHTML = `<h3 class="th" style="margin:0 0 8px">Contents</h3>` + CHS.map(c => `<button class="tool crow chrow${c.n === open ? ' open' : ''}" data-ch="${c.n}"><b>${chName(c.n)} · ${esc(c.title)}</b><span>${chapterProgress(c.n)}% read</span></button>` +
    (c.n === open ? `<div class="chpages">${ORD[c.n].map((P, i) => `<button class="tool crow" data-p="${P}"><b>${i + 1}. ${esc(PG[P] ? PG[P].title : 'Page ' + (i + 1))}</b>${store.read[P] ? '<span>Read ✓</span>' : ''}</button>`).join('')}${c.acts.length ? `<button class="tool crow" data-go="c${c.n}-acts"><b>Activities</b><span>${c.acts.map(k => (ACTS.info[k] || [k])[0]).join(' · ')}</span></button>` : ''}</div>` : '')).join('') };
  draw(); ensureCh(open).then(draw);
  const close = sheet(n); n.addEventListener('click', e => { const ch = e.target.closest('[data-ch]'); if (ch) { open = +ch.dataset.ch; draw(); ensureCh(open).then(draw); return }
    const b = e.target.closest('[data-p],[data-go]'); if (!b) return; close(); b.dataset.go ? go(b.dataset.go) : go('p-' + b.dataset.p) });
}
function keepsakesModal() {
  const n = document.createElement('div'), keep = collectKeepsakes();
  n.innerHTML = `<h3 class="th" style="margin:0 0 10px">My keepsakes</h3>` +
    (keep.length
      ? `<div class="kgrid">${keep.map(([i, t, d, g]) => `<button class="tool" data-go="${g}"><b>${i} ${esc(t)}</b><span>${esc(d)}</span></button>`).join('')}</div>`
      : `<p class="mut" style="margin:0">Things you make in the activities (mood cards, your glow-up routine, your crown, your diary, your letter) will be kept here.</p>`);
  const close = sheet(n);
  n.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (!b) return; close(); go(b.dataset.go) });
}

/* ---------- front & back matter, links, the community page ---------- */
const IG = 'https://www.instagram.com/infano.care/', SITE = 'https://infano.care/', COURSE = 'https://infano.care/adolescentProgram/', CIRCLE = 'https://infano.care/the-support-circle';
const LINKS = {2: [[SITE, 181, 436, 253, 509, 'Visit infano.care', 524]], 230: [[COURSE, 168, 222, 264, 318, 'Enrol in the course', 364]]};
const linkButtons = P => (LINKS[P] || []).map(([u, , , , , lab]) => `<p class="s-links"><a class="btn" href="${u}" target="_blank" rel="noopener">${esc(lab)} ↗</a></p>`).join('');
function afterSection(n) { const c = CB(n); if (c.acts.length) return `c${n}-acts`; if (c.kind === 'front') return 'c1'; return 'profile' }
const IGICON = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none"/></svg>';
function customPage(p, mode, pw) {
  const d = document.createElement(mode === 'book' ? 'div' : 'article'); d.dataset.p = p.id;
  d.className = mode === 'book' ? 'bpage cpage' : 'story cpage-story';
  if (mode === 'book') d.style.setProperty('--pw', pw + 'px');
  const name = readerName();
  d.innerHTML = `<div class="fx"></div><div class="community">
    <div class="ck">The end… and the beginning</div>
    <h2>You did it${name ? ', ' + esc(name) : ''}! 💜</h2>
    <p class="lead">Gigi’s story ends here, but yours is just getting started. Come and be part of a safe, judgement-free circle of girls who get it.</p>
    <a class="igcard" href="${IG}" target="_blank" rel="noopener"><span class="iglogo">${IGICON}</span><span><b>Follow @infano.care</b><small>Daily tips, real talk and Gigi’s new adventures on Instagram</small></span><span class="arr">↗</span></a>
    <div class="clinks">
      <a href="${CIRCLE}" target="_blank" rel="noopener"><b>The Circle</b><small>Join the peer support community</small></a>
      <a href="${COURSE}" target="_blank" rel="noopener"><b>Adolescent course</b><small>Learn more with experts</small></a>
      <a href="${SITE}" target="_blank" rel="noopener"><b>infano.care</b><small>Resources and expert help</small></a>
    </div>
    <button class="btn" data-go="profile">See my badges & keepsakes</button>
    <p class="small">The Awkward Age · A book by Infano.Care for all adolescent girls · © 2025 Berrybird Technologies Pvt. Ltd.<br>With guidance from Sanjivani (psychologist) and Dr. Isha Kapoor (gynaecologist). Childline 1098 · Emergency 112</p>
  </div>`;
  return d;
}

/* ---------- badges: earned once, dated, kept in the reader's state ---------- */
function readerName() { const u = window.BookBridge && BookBridge.user; return (u && u.name) || store.name || (store.st_recap && store.st_recap.name) || '' }
function badgeList() {
  const B = (window.ACTS && ACTS.badge) || {}, I = (window.ACTS && ACTS.info) || {}, L = [];
  const readAll = n => (ORD[n] || []).length > 0 && ORD[n].every(p => store.read[p]);
  L.push({id: 'welcome', t: 'Ready, set, glow', d: 'Read the welcome pages', ch: 0, got: readAll(0), go: 'c0', ic: '👋'});
  for (const c of STORY_CH) {
    L.push({id: 'read' + c.n, t: `${c.title} reader`, d: `Read every page of ${chName(c.n)}`, ch: c.n, got: readAll(c.n), go: 'c' + c.n, ic: '📖'});
    for (const k of c.acts) L.push({id: k, t: B[k] || k, d: (I[k] || [k])[0], ch: c.n, got: !!store.done[k], go: k, act: 1, ic: '⭐'});
  }
  const core = L.filter(b => b.ch >= 1);
  L.push({id: 'graduate', t: 'Awkward Age graduate', d: 'Read all 10 parts and finish all 20 activities', ch: 11, got: core.every(b => b.got), go: 'home', ic: '🎓'});
  return L;
}
let badgeReady = false;
function trackBadges() {
  if (!window.ACTS || !ACTS.badge) return; store.earned ??= {};
  const fresh = [];
  for (const b of badgeList()) if (b.got && !store.earned[b.id]) { store.earned[b.id] = new Date().toISOString(); fresh.push(b) }
  for (const b of fresh) {
    if (!window.BookBridge) continue;
    BookBridge.emit('badge_earned', {badge: b.id, title: b.t, chapter: b.ch});
    if (b.act) BookBridge.emit('activity_completed', {activity: b.id, chapter: b.ch});
    if (/^read\d+$/.test(b.id)) BookBridge.emit('chapter_completed', {chapter: b.ch});
    if (b.id === 'graduate') BookBridge.emit('book_completed', {});
  }
  if (badgeReady) for (const b of fresh) if (!b.act) toast(`${b.ic} Badge earned: <b>${esc(b.t)}</b>`);
}
function toast(html) { const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.innerHTML = html; document.body.appendChild(t); requestAnimationFrame(() => t.classList.add('in')); setTimeout(() => { t.classList.remove('in'); setTimeout(() => t.remove(), 400) }, 3200); try { S.chime && S.chime(880) } catch (e) {} }
const fmtDate = iso => { try { return new Date(iso).toLocaleDateString(undefined, {day: 'numeric', month: 'short', year: 'numeric'}) } catch (e) { return '' } };

/* ---------- my profile: progress, badges, keepsakes ---------- */
function profile() {
  if (window.BookBridge && typeof window.BookBridge.openBadges === 'function' && window.BookBridge.openBadges()) return;
  route = 'profile'; app.className = 'stage'; $('#crumb').textContent = 'My profile'; $('#progbar').style.width = '0';
  trackBadges();
  const L = badgeList(), got = L.filter(b => b.got).length;
  const allPages = CHS.reduce((a, c) => a + ORD[c.n].length, 0), rd = CHS.reduce((a, c) => a + ORD[c.n].filter(p => store.read[p]).length, 0);
  const acts = STORY_CH.reduce((a, c) => a + c.acts.length, 0), actsDone = STORY_CH.reduce((a, c) => a + c.acts.filter(k => store.done[k]).length, 0);
  const chDone = STORY_CH.filter(c => chapterProgress(c.n) === 100).length;
  const name = readerName(), linked = !!(window.BookBridge && BookBridge.user);
  const last = store.lastRead || store.last;
  const keep = collectKeepsakes();
  app.innerHTML = `<section class="screen prof"><button class="back" data-go="home">← Library</button>
  <div class="phead2"><div class="pav">${esc((name || 'You')[0].toUpperCase())}</div><div><div class="k">My profile</div><h1>${name ? esc(name) : 'Hello, bestie'}</h1>
    ${linked ? '' : `<label class="nm">What should Gigi call you? <input id="nm" maxlength="24" value="${esc(store.name || '')}" placeholder="Your name or nickname"></label>`}</div>
    ${last && last !== 'profile' ? `<button class="btn" data-go="${esc(last)}">Continue reading</button>` : ''}</div>
  <div class="pstats"><div><b>${rd}</b><span>of ${allPages} pages read</span></div><div><b>${chDone}</b><span>of 10 chapters finished</span></div><div><b>${actsDone}</b><span>of ${acts} activities done</span></div><div><b>${got}</b><span>of ${L.length} badges earned</span></div></div>
  <h3 class="th">My badges</h3>
  <div class="bgrid">${L.map(b => `<button class="bdg${b.got ? ' got' : ''}" data-go="${b.go}" title="${esc(b.d)}"><span class="bi">${b.got ? b.ic : '🔒'}</span><b>${esc(b.t)}</b><small>${b.got && store.earned[b.id] ? 'Earned ' + fmtDate(store.earned[b.id]) : esc(b.d)}</small></button>`).join('')}</div>
  <h3 class="th">My keepsakes</h3>
  ${keep.length ? `<div class="kgrid">${keep.map(([i, t, d, g]) => `<button class="tool" data-go="${g}"><b>${i} ${esc(t)}</b><span>${esc(d)}</span></button>`).join('')}</div>` : '<p class="mut">Things you make in the activities (mood cards, your crown, your diary, your letter) will be kept here.</p>'}
  <p class="savenote">${linked ? '✓ Saved to your Infano.Care account.' : 'Saved on this device. Log in to Infano.Care to keep your badges and keepsakes on every device.'}</p>
  </section>`;
  const nm = $('#nm', app); if (nm) nm.addEventListener('change', () => { store.name = nm.value.trim().slice(0, 24); save(); profile() });
  store.last = 'profile'; save();
}

/* ---------- router (remembers your place across refreshes) ---------- */
function go(r) { if (location.hash !== '#' + r) location.hash = r; else onRoute() }
function onRoute() {
  const h = location.hash.slice(1) || store.last || 'home'; closePop(); clearFx(); S.stopAmb(); $$('.sheet').forEach(x => x.remove()); if (hzNode) { hzNode.stop(); hzNode = null }
  const reading = h.startsWith('p-'); $('#player').classList.toggle('lite', !reading);
  if (!reading && route === 'read') pauseNarr();
  if (h !== 'team') store.lastNonTeam = h;
  if (reading) {
    const P = +h.slice(2), n0 = chOf(P);
    if (!CH[n0]) { app.className = 'stage'; app.innerHTML = '<p class="loadmsg">Opening the book…</p>'; ensureCh(n0).then(() => { if (location.hash === '#' + h || store.last === h) onRoute() }).catch(() => app.innerHTML = '<p class="loadmsg">Could not load this chapter. Please refresh.</p>'); return }
    if (!PG[P]) return go('home');
    const n = chOf(P), r = resolveLayout();
    let fresh = false;
    if (route !== 'read' || n !== CHAP || r.spread !== spreadNow) { CHAP = n; spreadNow = r.spread; views = buildViews(r.spread); fresh = true }
    route = 'read'; const i = views.findIndex(v => v.includes(P));
    if (fresh || !(views[vi] && views[vi].includes(P) && $('#app .reading, #app [data-p]'))) show(i); return;
  }
  pauseNarr();
  if (h === 'team') return teamPanel();
  if (h === 'profile') return profile();
  if (/^c\d+$/.test(h)) return chapterIntro(+h.slice(1));
  const m = h.match(/^c(\d+)-acts$/); if (m) { CHAP = +m[1]; route = h; app.className = ''; store.last = h; save(); return ACTS.hub(CHAP) }
  if (window.ACTS && ACTS.routes[h]) { route = h; app.className = ''; CHAP = ACTS.chapterOf[h] || CHAP; store.last = h; save(); return ACTS.routes[h]() }
  home();
}
addEventListener('hashchange', onRoute);
$('#home').addEventListener('click', () => go('home'));
$('#more').addEventListener('click', () => { const o = $('#player').classList.toggle('open'); $('#more').setAttribute('aria-expanded', o) });
$('#contents').addEventListener('click', contents);
$('#acts').addEventListener('click', () => go(CB(CHAP) && CB(CHAP).acts.length ? `c${CHAP}-acts` : 'profile'));
const ksBtn = $('#keepsakes'); if (ksBtn) ksBtn.addEventListener('click', keepsakesModal);
const meBtn = $('#me'); if (meBtn) meBtn.addEventListener('click', () => go('profile'));
$('#team').addEventListener('click', () => go('team'));

new Promise(r => document.readyState === 'loading' ? addEventListener('DOMContentLoaded', r) : setTimeout(r, 0)).then(() => {
  window.APP = {store, save, S, SH, AMB, ACT, go, sheet, esc, $, $$, MOODS, MOODMSG, R, pauseNarr, ORD, PG, CHS, chapterProgress, badgeList};
  if (!location.hash && store.last && store.last !== 'home') history.replaceState(null, '', '#' + store.last);
  try { trackBadges() } catch (e) {} badgeReady = true; save();
  onRoute(); btnState();
}).catch(e => { app.innerHTML = '<p style="padding:20px">Could not load the book. Please refresh.</p>'; console.error(e) });
}
