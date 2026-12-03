/* eslint-disable */
/* Activities: Ch1 "Calm the Storm", "Color My Mood"; Ch2 "Red Flag, Green Flag", "Speak Your Truth". Progress is saved in the reader's profile via platform.js. */
{
const A = () => window.APP;
const app = document.getElementById('app');
const q = s => app.querySelector(s), qa = s => [...app.querySelectorAll(s)];
const confetti = (el, n = 24) => { const {SH, R} = A(); for (let i = 0; i < n; i++) { const d = document.createElement('div'); d.className = 'fxe';
  d.innerHTML = SH[i % 3 ? 'star' : 'heart'](['#f6c330', '#f4a6bd', '#7fcfd3', '#c9b3ef'][i % 4]);
  d.style.cssText = `left:${R(20, 80)}%;top:${R(40, 70)}%;width:${R(12, 22)}px;height:${R(12, 22)}px;--dx:${R(-160, 160)}px;--dy:${R(-260, -80)}px;animation:rise ${R(1.6, 2.8)}s ease-out forwards;z-index:20`;
  el.appendChild(d); setTimeout(() => d.remove(), 3000) } };
const frame = (back, title, lead, body) => `<section class="screen"><button class="back" data-go="${back}">← Activities</button><div class="panel act"><h2>${title}</h2><p class="lead">${lead}</p>${body}</div></section>`;
const S = () => A().S;

/* ---------------- hubs ---------------- */
const INFO0 = {
  storm: ['Calm the Storm', 'Turn Gigi\'s worry clouds into stars, one tool at a time: breathing, talking, writing, listening and gratitude.', '5 min', 'linear-gradient(#4d4372,#9a86c0)', '<img src="art/p12_sA.webp" alt="" style="position:absolute;right:6%;bottom:-30%;height:150%">'],
  mood: ['Color My Mood', 'Colour your day in four slices with Gigi\'s Mood Meter, finish the sentence, and keep a private mood card.', '3 min', '#fdf3f7', null],
  flags: ['Red Flag, Green Flag', 'Swipe through real situations from Gigi\'s friendships. Is it healthy, iffy or a red flag? Learn what to say back.', '5 min', 'linear-gradient(135deg,#d9f2e3,#fff5d6 50%,#fde0e4)', '<div class="flagart"><span class="g">✓</span><span class="y">!</span><span class="r">✕</span></div>'],
  chat: ['Speak Your Truth', 'Chat as Gigi with the Squad and with Mumma. Choose what to say, see what happens, then build your own I-statement.', '6 min', '#e9f7ef', '<div class="chatart"><i></i><i class="me"></i><i></i></div>']
};
const BADGE0 = {storm: 'Storm calmer', mood: 'Mood artist', flags: 'Flag spotter', chat: 'Truth speaker'};
function hub(n) {
  const {store, esc, ORD, CHS} = A(); const INFO = window.ACTS.info, BADGE = window.ACTS.badge; const c = CHS.find(x => x.n === n); const readAll = ORD[n].every(p => store.read[p]);
  const card = k => { const [t, d, m, bg, art] = INFO[k] || ['Activity', '', '', '#fff', '']; return `<button class="acard${store.done[k] ? ' done' : ''}" data-go="${k}"><span class="tag">${store.done[k] ? 'Done ✓' : m}</span>
    <div class="art" style="background:${bg};${art ? '' : 'display:grid;place-items:center'}">${typeof art === 'function' ? art() : art || pieSVG(['#e0463c', '#f2a63b', '#4f86c6', '#8e8a96'], 96)}</div><h3>${t}</h3><p>${d}</p></button>` };
  const b = (got, t) => `<div class="bdg${got ? ' got' : ''}" title="${t}"><span class="bi">${got ? '⭐' : '🔒'}</span><b>${t}</b><small>${got ? 'Earned' : 'Not yet'}</small></div>`;
  app.innerHTML = `<section class="screen"><button class="back" data-go="c${n}">← ${c.label || 'Chapter ' + n}</button><div class="panel" style="position:relative;overflow:hidden">
  <h2>${readAll ? `You finished ${c.label || 'Chapter ' + n}!` : `${c.label || 'Chapter ' + n} activities`}</h2>
  <p class="lead">${readAll ? (c.doneMsg || 'Now try what Gigi learned.') : `Two activities built from “${esc(c.title)}”. They work best after reading the chapter.`} Everything you make is saved privately in your profile.</p>
  <div class="cards">${c.acts.map(card).join('')}</div>
  <h3 class="th" style="margin-top:22px">Your badges</h3>
  <div class="bgrid hubb">${b(readAll, `${c.title} reader`)}${c.acts.map(k => b(store.done[k], BADGE[k])).join('')}</div>
  <p style="margin-top:18px"><button class="btn ghost" data-go="p-${store.pageOf[n] || ORD[n][0]}">Back to the book</button> ${(() => { const nx = CHS.find(x => x.n === n + 1); return nx ? `<button class="btn" data-go="${nx.kind === 'back' ? 'p-' + nx.r[0] : 'c' + nx.n}">Next: ${nx.label || 'Chapter ' + nx.n} →</button>` : '' })()}</p></div></section>`;
  if (readAll && !store['cele' + n]) { store['cele' + n] = 1; A().save(); S().chime(); confetti(q('.panel'), 30) }
}

/* ---------------- Calm the Storm (Ch1) ---------------- */
const WORRIES = ['What if everyone laughs again?', 'What if I fail the test?', 'Why can\'t I be more confident?', 'Cousin\'s wedding pressure', 'Trying to be "perfect"'];
const TOOLS = [['breathe', 'Breathe 4-4-4', 'like Ms. Shruti taught'], ['talk', 'Talk to someone', 'like Riha did'], ['write', 'Write it down', 'Gigi\'s diary'], ['listen', 'Listen to calm', '432 Hz, eyes closed'], ['grat', 'Gratitude doodle', '3 small good things']];
function storm() {
  const {esc, store, SH, R, save} = A();
  const st = store.st_storm && store.st_storm.w ? store.st_storm : {w: WORRIES.map(t => ({t, d: 0}))}; store.st_storm = st; save();
  let sel = null;
  app.innerHTML = frame('c1-acts', 'Calm the Storm', 'Gigi\'s head felt like a storm. Tap a worry cloud, then choose one of her tools to calm it. Every cloud you calm becomes a star.',
   `<div class="sky" id="sky"><div class="fx" style="position:absolute;inset:0"></div><img class="gigi" src="art/p14_gigi.webp" alt="Gigi writing in her diary"></div>
   <div id="hint" class="now" style="font-size:14px;margin:10px 0 0">Tap a cloud to start.</div>
   <div class="tools" id="tools">${TOOLS.map(([k, t, s]) => `<button class="tool" data-t="${k}" disabled><b>${t}</b><span>${s}</span></button>`).join('')}</div>
   <div id="mini"></div><p style="margin-top:12px"><button class="btn ghost" id="addw">+ Add my own worry</button> <button class="btn ghost" id="restart">Start over</button></p>`);
  const sky = q('#sky'), fx = sky.querySelector('.fx'), hint = q('#hint'), mini = q('#mini');
  const SPOTS = [[6, 8], [56, 4], [30, 26], [66, 30], [4, 44], [44, 52], [74, 58]];
  const left = () => st.w.filter(w => !w.d).length;
  const addStar = () => { const s = document.createElement('div'); s.className = 'star'; s.innerHTML = SH.star('#ffe17a'); s.style.left = R(6, 92) + '%'; s.style.top = R(4, 40) + '%'; s.style.animationDelay = R(0, 2) + 's'; s.style.width = s.style.height = R(12, 22) + 'px'; fx.appendChild(s) };
  const draw = () => { sky.querySelectorAll('.worry').forEach(e => e.remove());
    st.w.forEach((w, i) => { if (w.d) return; const b = document.createElement('button'); b.className = 'worry'; b.dataset.i = i; b.textContent = w.t;
      const [x, y] = SPOTS[i % SPOTS.length]; b.style.left = (sky.clientWidth < 520 ? Math.min(x, 50) : x) + '%'; b.style.top = y + '%'; b.style.animationDelay = (i * .6) + 's'; b.setAttribute('aria-pressed', sel === i); sky.appendChild(b) }) };
  const tone = () => { const f = 1 - left() / st.w.length; sky.style.background = `linear-gradient(hsl(${250 - f * 10} ${30 + f * 10}% ${35 - f * 22}%), hsl(255 ${25 + f * 15}% ${50 - f * 30}%) 55%, hsl(270 35% ${72 - f * 40}%))`; sky.classList.toggle('calm', !left()) };
  st.w.filter(w => w.d).forEach(addStar); draw(); tone();
  const ending = () => { for (let i = 0; i < 14; i++) addStar(); confetti(sky, 20); hint.innerHTML = '';
    mini.innerHTML = `<div class="mini" style="text-align:center"><p style="font:italic 700 20px/1.4 Poppins,sans-serif;color:#674b9b;margin:4px 0">"I survived the storm, and now I see stars."</p>
      <p>You used Gigi's tools to calm every cloud. <b>Badge earned: Storm calmer.</b></p><p><b>Which tool helped you most?</b></p>
      <div class="because" id="fav">${TOOLS.map(([k, t]) => `<button data-f="${k}" aria-pressed="${store.favTool === k}">${t}</button>`).join('')}</div><p id="favmsg" style="color:#0faaa1;min-height:1.4em"></p>
      <p><button class="btn ghost" data-a="again">Play again</button> <button class="btn pink" data-go="mood">Next: Color My Mood</button></p></div>`;
    mini.querySelector('#fav').onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; store.favTool = b.dataset.f; save(); mini.querySelectorAll('[data-f]').forEach(x => x.setAttribute('aria-pressed', x === b)); mini.querySelector('#favmsg').textContent = 'Saved. Keep this tool for your next stormy day.' };
    mini.querySelector('[data-a=again]').onclick = () => { delete store.st_storm; save(); storm() } };
  if (!left()) ending();
  sky.addEventListener('click', e => { const b = e.target.closest('.worry'); if (!b) return; S().unlock(); sel = +b.dataset.i; draw(); mini.innerHTML = '';
    qa('.tool').forEach(t => t.disabled = false); hint.innerHTML = `Calm <b>"${esc(st.w[sel].t)}"</b> with a tool below.`; S().tone(520, .2, 'sine', .03) });
  q('#tools').addEventListener('click', e => { const t = e.target.closest('[data-t]'); if (!t || sel == null) return; runTool(t.dataset.t) });
  q('#restart').onclick = () => { delete store.st_storm; save(); storm() };
  q('#addw').onclick = () => { mini.innerHTML = `<div class="mini"><label for="nw"><b>What's on your mind?</b> Only you can see it.</label><input type="text" id="nw" maxlength="60" placeholder="e.g. My friend didn't reply"><p><button class="btn" id="nwok">Add cloud</button></p></div>`;
    const inp = mini.querySelector('#nw'); inp.focus(); mini.querySelector('#nwok').onclick = () => { const v = inp.value.trim(); if (!v) return; st.w.push({t: v, d: 0}); save(); mini.innerHTML = ''; draw(); tone() } };
  const finish = () => { st.w[sel].d = 1; save(); const el = sky.querySelector(`.worry[data-i="${sel}"]`); if (el) el.classList.add('gone'); S().chime(); addStar(); sel = null; mini.innerHTML = '';
    qa('.tool').forEach(t => t.disabled = true); setTimeout(() => { draw(); tone() }, 700);
    if (!left()) { store.done.storm = 1; save(); setTimeout(ending, 800) } else hint.textContent = `${left()} cloud${left() > 1 ? 's' : ''} left. Tap the next one.` };
  const done = (label = 'Done') => `<p style="margin:12px 0 0"><button class="btn" data-a="done">${label}</button></p>`;
  function runTool(k) {
    let h = '';
    if (k === 'breathe') h = `<div class="mini"><b>One round of 4-4-4 breathing</b><div class="breath"><div class="orb" id="orb">Ready?<small>tap start</small></div><button class="btn teal" id="go">Start</button></div>${done('I feel calmer')}</div>`;
    if (k === 'talk') h = `<div class="mini"><b>Text Riha about it</b><div class="chat me" id="me">${esc(st.w[sel].t)}</div><div id="rep"></div><div class="because" id="say"><button data-s="0">I just feel weird today.</button><button data-s="1">Can we talk at lunch?</button><button data-s="2">I don't know what I feel.</button></div>${done()}</div>`;
    if (k === 'write') h = `<div class="mini"><label for="dia"><b>Dear Diary,</b> write one or two lines. Only you will see this.</label><textarea id="dia" rows="3" placeholder="Today I felt… because…"></textarea>${done('Close my diary')}</div>`;
    if (k === 'listen') h = `<div class="mini"><b>Close your eyes and listen for 10 seconds</b><div class="hz" style="margin-top:8px"><button class="btn teal" id="ls">Play calm tone</button><div class="viz">${'<span></span>'.repeat(14)}</div></div>${done()}</div>`;
    if (k === 'grat') h = `<div class="mini"><b>Pick 3 small good things from today</b><div class="doodles" id="dd">${['🍫', '🌳', '🫧', '🌙', '⭐', '🐶', '🎧', '💌', '☕'].map(x => `<button data-d="${x}" aria-label="${x}">${x}</button>`).join('')}</div>${done('Thank you, universe')}</div>`;
    mini.innerHTML = h; const m = mini.firstElementChild; m.scrollIntoView({behavior: 'smooth', block: 'nearest'});
    m.querySelector('[data-a=done]').onclick = finish;
    if (k === 'breathe') { const orb = m.querySelector('#orb'); m.querySelector('#go').onclick = e => { e.target.disabled = true; const seq = [['Breathe in', 1, 392], ['Hold', 1, 0], ['Breathe out', 0, 294]]; let i = 0, n = 4;
      const tick = () => { if (!document.contains(orb)) return; const [a, big, f] = seq[i]; orb.classList.toggle('big', !!big); orb.innerHTML = `${a}<small>${n}</small>`; if (n === 4 && f) S().tone(f, 3.8, 'sine', .025);
        if (--n > 0) return setTimeout(tick, 1000); n = 4; i++; if (i < 3) setTimeout(tick, 1000); else setTimeout(() => { orb.className = 'orb'; orb.innerHTML = 'Nice<small>shoulders down</small>' }, 1000) }; tick() } }
    if (k === 'talk') { const Rp = ['Hey, I\'m here. Math tests are temporary but you\'re my constant. 💜', 'Always. Neem tree spot? I\'ll bring chocolate 🍫', 'That\'s okay. Feelings are messy, and that\'s normal.'];
      m.querySelector('#say').onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; m.querySelector('#me').textContent = b.textContent; m.querySelector('#rep').innerHTML = '<div class="chat">typing…</div>';
        setTimeout(() => { m.querySelector('#rep').innerHTML = `<div class="chat"><b>Riha:</b> ${Rp[b.dataset.s]}</div>`; S().chime(990) }, 900) } }
    if (k === 'listen') { let on = null; m.querySelector('#ls').onclick = e => { const s = S(); s.unlock(); const c = s.ctx; if (!c || on) return; const g = c.createGain(); g.gain.value = 0; g.connect(c.destination); g.gain.linearRampToValueAtTime(.05, c.currentTime + 1);
        const o = c.createOscillator(); o.frequency.value = 432; o.connect(g); o.start(); const o2 = c.createOscillator(); o2.frequency.value = 216; const g2 = c.createGain(); g2.gain.value = .5; o2.connect(g2).connect(g); o2.start();
        const bars = m.querySelectorAll('.viz span'); const iv = setInterval(() => bars.forEach((b, i) => b.style.height = (25 + 60 * Math.abs(Math.sin(Date.now() / 600 + i * .5))) + '%'), 120);
        on = 1; e.target.textContent = 'Listening…'; setTimeout(() => { g.gain.linearRampToValueAtTime(0, c.currentTime + .8); setTimeout(() => { o.stop(); o2.stop(); clearInterval(iv) }, 900); e.target.textContent = 'Play again'; on = null }, 10000) } }
    if (k === 'grat') { const dd = m.querySelector('#dd'); dd.onclick = e => { const b = e.target.closest('[data-d]'); if (!b) return; const on = b.getAttribute('aria-pressed') === 'true';
      if (!on && dd.querySelectorAll('[aria-pressed=true]').length >= 3) return; b.setAttribute('aria-pressed', !on); S().tone(700 + Math.random() * 300, .15, 'sine', .03) } }
  }
}

/* ---------------- Color My Mood (Ch1) ---------------- */
const TIMES = ['Morning', 'Noon', 'Evening', 'Night'];
function arc(i, r = 140, c = 150) { const a0 = (i * 90 - 90) * Math.PI / 180, a1 = ((i + 1) * 90 - 90) * Math.PI / 180;
  return `M${c} ${c}L${c + r * Math.cos(a0)} ${c + r * Math.sin(a0)}A${r} ${r} 0 0 1 ${c + r * Math.cos(a1)} ${c + r * Math.sin(a1)}Z` }
function pieSVG(cols, size = 120, labels) {
  return `<svg viewBox="0 0 300 300"${size ? ` width="${size}" height="${size}"` : ''} class="${labels ? 'pie' : ''}">${cols.map((c, i) => `<path d="${arc(i)}" fill="${c || '#efe8f4'}" data-s="${i}"/>`).join('')}
  ${labels ? TIMES.map((t, i) => { const a = (i * 90 - 45) * Math.PI / 180; return `<text x="${150 + 85 * Math.cos(a)}" y="${150 + 85 * Math.sin(a) + 4}" text-anchor="middle">${t}</text>` }).join('') : ''}</svg>`;
}
function mood() {
  const {store, MOODS, MOODMSG, esc, save} = A(); store.moods ??= [];
  const st = store.st_mood || {cols: [null, null, null, null], feel: [null, null, null, null], slice: 0, why: ''}; store.st_mood = st;
  app.innerHTML = frame('c1-acts', 'Color My Mood', 'Like Gigi with Ms. Shruti\'s Mood Meter: pick a time of day, then the colour that matches how you felt.',
  `<div class="moodwrap"><div><div id="pie"></div><div class="times" id="times" role="group" aria-label="Time of day">${TIMES.map((t, i) => `<button data-i="${i}">${t}</button>`).join('')}</div></div>
  <div><b id="ask"></b><div class="sw" id="sw" style="margin-top:8px">${MOODS.map(([m, c]) => `<button data-m="${m}" style="background:${c}">${m}</button>`).join('')}</div>
  <p id="tip" style="min-height:3em;color:#5a5163;font-size:14.5px;margin:10px 0 0"></p></div></div>
  <div class="sentence" id="sent"></div>
  <div class="because" id="bec">${['I had a test', 'my friend helped me', 'I was tired', 'someone was kind', 'I got time to rest', 'I felt left out'].map(x => `<button>${x}</button>`).join('')}</div>
  <input type="text" id="why" maxlength="80" placeholder="…or write your own reason" aria-label="Because" value="${esc(st.why)}">
  <p style="margin-top:12px"><button class="btn pink" id="savec">Save my mood card</button> <span style="font-size:13px;color:#6c6178">Saved privately in your profile.</span></p>
  <div id="cardout"></div><h3 class="th" style="margin-top:22px" id="jh"></h3><div class="journal" id="jr"></div>`);
  const root = q('section');
  const paint = () => { q('#pie').innerHTML = pieSVG(st.cols, 0, 1);
    qa('#pie path').forEach(p => p.classList.toggle('sel', +p.dataset.s === st.slice));
    qa('#times button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === st.slice));
    qa('#sw button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === st.feel[st.slice]));
    q('#ask').textContent = `How did you feel in the ${TIMES[st.slice].toLowerCase()}?`;
    const opt = (arr, v) => arr.map(x => `<option${x === v ? ' selected' : ''}>${esc(x)}</option>`).join('');
    const f = (st.feel[st.slice] || 'okay').toLowerCase();
    q('#sent').innerHTML = `“Today I felt <select id="sf" aria-label="Feeling">${opt(['okay', ...MOODS.map(m => m[0].toLowerCase())], f)}</select> in the <select id="st" aria-label="Time">${opt(TIMES.map(t => t.toLowerCase()), TIMES[st.slice].toLowerCase())}</select> because <span id="sb" style="color:#e41e66">${esc(st.why || '…')}</span>.”`; save() };
  paint();
  root.addEventListener('click', e => {
    const s = e.target.closest('#pie path,#times button'); if (s) { st.slice = +(s.dataset.s ?? s.dataset.i); paint(); return }
    const m = e.target.closest('#sw button'); if (m) { S().unlock(); const c = MOODS.find(x => x[0] === m.dataset.m); st.feel[st.slice] = c[0]; st.cols[st.slice] = c[1]; q('#tip').innerHTML = `<b>Ms. Shruti says:</b> ${esc(MOODMSG[c[0]])}`; S().chime(600 + st.slice * 80);
      const nx = st.cols.findIndex(x => !x); paint(); if (nx >= 0) setTimeout(() => { st.slice = nx; paint() }, 650); return }
    const b = e.target.closest('#bec button'); if (b) { st.why = b.textContent; q('#why').value = st.why; q('#sb').textContent = st.why; save() }
  });
  root.addEventListener('change', e => { if (e.target.id === 'st') { st.slice = TIMES.findIndex(t => t.toLowerCase() === e.target.value); paint() } });
  root.addEventListener('input', e => { if (e.target.id === 'why') { st.why = e.target.value; q('#sb').textContent = st.why || '…'; save() } });
  const card = c => `<div class="mcard">${pieSVG(c.cols, 120)}<div><q>${esc(c.text)}</q><small>${esc(c.date)}</small></div></div>`;
  const journal = () => { q('#jh').textContent = store.moods.length ? 'My mood journal' : ''; q('#jr').innerHTML = store.moods.slice().reverse().map(card).join('') };
  journal();
  q('#savec').onclick = () => {
    if (!st.cols.some(Boolean)) { q('#tip').textContent = 'Colour at least one slice first.'; return }
    const text = `Today I felt ${q('#sf').value} in the ${q('#st').value} because ${st.why.trim() || 'it was that kind of day'}.`;
    const c = {cols: st.cols.slice(), text, date: new Date().toLocaleDateString(undefined, {weekday: 'long', day: 'numeric', month: 'short'})};
    store.moods.push(c); store.done.mood = 1; delete store.st_mood; save(); q('#cardout').innerHTML = card(c) + '<p style="color:#0faaa1;font-weight:600">Saved! Badge earned: Mood artist.</p>';
    S().chime(); confetti(q('.panel'), 16); journal();
  };
}

/* ---------------- Red Flag, Green Flag (Ch2) ---------------- */
const CARDS = [
  ['Tanvi', 'Can I hug you?', '(and waits for your answer)', 'g', 'Asking first and waiting for your answer is respect. That\'s a green light.', 'Yes! Bring it in 🤗  or  Not right now, but thanks for asking.'],
  ['Squad', 'Come onnn! We\'re your besties! You HAVE to tell us your crush!', '', 'r', 'Real friends don\'t push you to share what you\'re not ready to share. “Besties” isn\'t a password to your private stuff.', 'You can ask. But I can say no. Not today, guys.'],
  ['Riha', 'So these days you only celebrate with popular people, yes?', '(you DID text her)', 'r', 'This is guilt-tripping: instead of saying “I felt left out”, she blames you for something you didn\'t do.', 'I did text you this morning. Did you feel left out? I care about you.'],
  ['Saira', 'Hey, I felt a bit left out yesterday. Can we talk?', '', 'g', 'This is how healthy friends share feelings: honest, calm and about themselves, not blaming you.', 'Of course. Thanks for telling me. Lunch?'],
  ['Classmate', 'Send me your Insta password, I just want to see something 👀', '', 'r', 'Your passwords are yours alone. Anyone who asks for them is crossing a boundary, even as a “joke”.', 'No bro, Insta is personal.'],
  ['Friend', 'Jokes about your skin in front of everyone. You laugh… but it stings.', '', 'y', 'Yellow: you feel uncomfortable but don\'t know how to say it. Your feeling is valid. A quiet word later can fix it.', 'Hey, that joke stung a bit. Can you not do that?'],
  ['Friend', 'I\'m so sorry I forgot your birthday. I made you a card 💌', '', 'g', 'Owning a mistake and saying sorry is brave. That\'s a green flag friend.', 'Aww, thank you. That means a lot.'],
  ['Friend', 'If you were a REAL friend, you\'d bunk class and come with me.', '', 'r', '“If you were a real friend…” is pressure dressed up as friendship. You can be a good friend and still say no.', 'I am your friend, and I\'m still saying no. Let\'s hang out after school.'],
  ['Friend', 'That never happened. You\'re way too sensitive.', '(about something that did happen)', 'r', 'This is gaslighting: making you doubt your own memory and feelings. Trust what you know.', 'I remember it clearly, and it hurt. My feelings are real.'],
  ['Riha', 'U ok? Call if u wanna talk 🧡', '', 'g', 'Checking in without pressure. Green, green, green.', 'Thanks Riha. Can I call in 10?'],
  ['Squad Goals', 'Your “Good morning, besties 💖” sticker… no replies all day.', '', 'y', 'Yellow: it feels bad, but it might be nothing. Like Gigi, ask instead of guessing.', 'Hey, I sent a sticker and no one replied. Everything okay?'],
  ['Cousin', 'Keeps asking for your diary after you said no.', '', 'r', 'Asking once is fine. Ignoring your “no” is a red flag.', 'I said no, and I mean it. It\'s private.']
];
const FL = {g: ['Green', 'Healthy'], y: ['Yellow', 'Hmm, iffy'], r: ['Red', 'Red flag']};
function flags() {
  const {store, esc, save} = A();
  const st = store.st_flags && store.st_flags.a ? store.st_flags : {i: 0, a: []}; store.st_flags = st;
  app.innerHTML = frame('c2-acts', 'Red Flag, Green Flag', 'Real situations from Gigi\'s world. Swipe right for <b style="color:#2f9e5f">green</b> (healthy), left for <b style="color:#d6455d">red</b> (not okay), or tap <b style="color:#c99a12">yellow</b> if it feels iffy.',
   `<div class="deckwrap"><div class="deck" id="deck"></div><div class="flagbtns"><button class="fb r" data-f="r"><span>✕</span>Red</button><button class="fb y" data-f="y"><span>!</span>Yellow</button><button class="fb g" data-f="g"><span>✓</span>Green</button></div>
   <div class="fprog" id="fprog"></div></div><div id="fexp" aria-live="polite"></div>`);
  const deck = q('#deck'), exp = q('#fexp');
  const prog = () => { q('#fprog').innerHTML = CARDS.map((c, i) => `<i class="${st.a[i] ? (st.a[i] === c[3] ? 'ok' : 'no') : ''}${i === st.i ? ' cur' : ''}"></i>`).join('') };
  const end = () => { const n = st.a.filter((a, i) => a === CARDS[i][3]).length; store.done.flags = 1; save(); deck.innerHTML = ''; q('.flagbtns').classList.add('hide');
    exp.innerHTML = `<div class="mini" style="text-align:center"><p style="font:700 22px Poppins,sans-serif;color:#674b9b;margin:4px 0">You spotted ${n} of ${CARDS.length}!</p>
     <p>${n >= 10 ? 'Flag-spotting pro. Gigi would be proud.' : n >= 7 ? 'Great eye! Trust that gut feeling.' : 'Tricky ones, right? Guilt-trips and pressure often sound friendly. Practice makes it easier.'} <b>Badge earned: Flag spotter.</b></p>
     <p><b>Pick your go-to boundary line</b></p><div class="because" id="line">${['You can ask. But I can say no.', 'That\'s private.', 'I need some time to think.', 'That hurt my feelings.'].map(x => `<button aria-pressed="${store.myline === x}">${esc(x)}</button>`).join('')}</div>
     <p id="lmsg" style="color:#0faaa1;min-height:1.4em"></p><p><button class="btn ghost" id="again">Play again</button> <button class="btn pink" data-go="chat">Next: Speak Your Truth</button></p></div>`;
    confetti(q('.panel'), 22); S().chime();
    q('#line').onclick = e => { const b = e.target.closest('button'); if (!b) return; store.myline = b.textContent; save(); qa('#line button').forEach(x => x.setAttribute('aria-pressed', x === b)); q('#lmsg').textContent = 'Saved. Say it out loud once. It gets easier!' };
    q('#again').onclick = () => { delete store.st_flags; save(); flags() } };
  const draw = () => { prog(); if (st.i >= CARDS.length) return end(); const [who, msg, note] = CARDS[st.i];
    deck.innerHTML = `<div class="fcard" id="fc"><div class="stamp g">GREEN</div><div class="stamp r">RED</div><div class="who">${esc(who)}</div><div class="msg">${esc(msg)}</div>${note ? `<div class="note">${esc(note)}</div>` : ''}<div class="hintsw">← red · swipe · green →</div></div>`;
    exp.innerHTML = ''; q('.flagbtns').classList.remove('hide'); bindSwipe(q('#fc')) };
  const answer = f => { if (st.i >= CARDS.length || exp.innerHTML) return; S().unlock(); const c = CARDS[st.i]; st.a[st.i] = f; save(); const ok = f === c[3]; prog();
    const fc = q('#fc'); fc.style.transform = ''; fc.classList.add('picked', 'picked-' + f); ok ? S().chime(880) : S().tone(330, .25, 'triangle', .04);
    exp.innerHTML = `<div class="fexp ${c[3]}"><b>${ok ? 'Good eye!' : 'Look again:'} It's ${FL[c[3]][0].toLowerCase()}${c[3] === 'r' ? ' 🚩' : c[3] === 'g' ? ' 💚' : ' 💛'}</b><p>${esc(c[4])}</p><div class="say"><span>What you could say</span>“${esc(c[5])}”</div><button class="btn" id="nx">${st.i === CARDS.length - 1 ? 'See my result' : 'Next card'}</button></div>`;
    q('.flagbtns').classList.add('hide'); q('#nx').onclick = () => { fc.classList.add('out-' + f); st.i++; save(); setTimeout(draw, 300) }; q('#nx').focus({preventScroll: true}) };
  function bindSwipe(el) { let x0 = null, dx = 0;
    el.addEventListener('pointerdown', e => { x0 = e.clientX; el.setPointerCapture(e.pointerId); el.style.transition = 'none' });
    el.addEventListener('pointermove', e => { if (x0 == null) return; dx = e.clientX - x0; el.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`; el.style.setProperty('--g', Math.max(0, dx / 120)); el.style.setProperty('--r', Math.max(0, -dx / 120)) });
    const up = () => { if (x0 == null) return; x0 = null; el.style.transition = ''; if (Math.abs(dx) > 90) answer(dx > 0 ? 'g' : 'r'); else { el.style.transform = ''; el.style.setProperty('--g', 0); el.style.setProperty('--r', 0) } dx = 0 };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up) }
  q('.flagbtns').onclick = e => { const b = e.target.closest('[data-f]'); if (b) answer(b.dataset.f) };
  draw();
}

/* ---------------- Speak Your Truth (Ch2) ---------------- */
const SCENES = [
  {title: 'Squad Goals 👑', sub: 'Saira, Tanvi, Gigi', intro: [['Saira', '😂😂 this reel'], ['Tanvi', 'DEAD 💀'], ['me', 'Good morning, besties 💖', 'sticker'], ['sys', 'Yesterday · no replies'], ['sys', 'Today at school, they didn\'t even make space for you.']],
   ask: 'What does Gigi send?', opts: [
    ['p', 'It\'s fine 🙂 whatever', [['Saira', 'ok 👍'], ['sys', 'Nobody notices anything is wrong. The hurt stays inside.']], 'Passive: you bottle it up. Friends can\'t fix what they don\'t know about.', 15],
    ['a', 'Wow. Thanks for ignoring me, “besties” 🙄', [['Saira', '??? chill'], ['Tanvi', 'what is your problem today'], ['sys', 'Now everyone is defensive.']], 'Aggressive: the feeling is real, but blaming makes people defend instead of listen.', 30],
    ['s', 'Hey, I sent a sticker yesterday and no one replied. Did I do something wrong? I felt a bit hurt.', [['Saira', 'Dude what? Nooo! We were all watching that silly movie 😭'], ['Tanvi', 'Facts! We didn\'t even check properly. Sorry, G! 💜'], ['Saira', '🤗 group hug!!']], 'Assertive: honest, calm, about how YOU felt. This is what gives friends a chance to fix it.', 100]]},
  {title: 'Mumma ❤️', sub: 'Late at night', intro: [['sys', 'Gigi hasn\'t felt like herself for weeks. Teacher scolding, fights with Kiki didi, a mean comment on her reel…'], ['sys', 'Her diary says: “Dear Brain, why are you always so full?”']],
   ask: 'How does Gigi start the talk?', opts: [
    ['p', 'Nothing. Goodnight.', [['Mumma', 'Goodnight beta. Sleep early.'], ['sys', 'The lump in her throat stays.']], 'Passive: “nothing” keeps the door shut. Parents can\'t help with what they can\'t see.', 15],
    ['a', 'You never understand me anyway.', [['Mumma', 'What is this attitude now?'], ['sys', 'The talk turns into a fight.']], 'Aggressive: starting with blame makes it about who\'s wrong, not about what you feel.', 30],
    ['s', 'Mumma, can we talk? I need to tell you something, clearly. I\'m not okay.', [['Mumma', 'Sit down, Gigi. I\'m all ears. ❤️'], ['Mumma', 'I should hear you more often. Now onwards, one rule: we don\'t bottle things. We talk. Deal?'], ['me', 'Deal. 🥹']], 'Assertive: you asked for time and named the feeling. That\'s how the bridge called understanding gets built.', 100]]}
];
function chat() {
  const {store, esc, save} = A();
  const st = store.st_chat && store.st_chat.s != null ? store.st_chat : {s: 0, tries: [], done: []}; store.st_chat = st;
  app.innerHTML = frame('c2-acts', 'Speak Your Truth', 'Be Gigi. Choose what to send and see how it lands. There\'s no wrong try. You can always rewind.',
   `<div class="phone"><div class="phead"><b id="ptitle"></b><span id="psub"></span></div><div class="pbody" id="pbody"></div><div class="pchoices" id="pch"></div></div>
   <div class="meterrow"><span>Connection</span><div class="cm"><i id="cm"></i></div></div><div id="lesson" aria-live="polite"></div><div id="builder"></div>`);
  const body = q('#pbody'), ch = q('#pch'), lesson = q('#lesson');
  const bubble = ([who, t, k]) => who === 'sys' ? `<div class="sysmsg">${esc(t)}</div>` : `<div class="msgb ${who === 'me' ? 'me' : ''}${k ? ' ' + k : ''}">${who !== 'me' ? `<b>${esc(who)}</b>` : ''}${esc(t)}</div>`;
  const push = (m, delay) => new Promise(r => setTimeout(() => { if (m[0] !== 'me' && m[0] !== 'sys') { body.insertAdjacentHTML('beforeend', '<div class="msgb typing"><i></i><i></i><i></i></div>'); body.scrollTop = 1e6;
      setTimeout(() => { const t = body.querySelector('.typing'); t && t.remove(); body.insertAdjacentHTML('beforeend', bubble(m)); body.scrollTop = 1e6; S().ping(); r() }, 700) }
    else { body.insertAdjacentHTML('beforeend', bubble(m)); body.scrollTop = 1e6; r() } }, delay));
  const meter = v => { q('#cm').style.width = v + '%'; q('#cm').style.background = v > 70 ? '#25c06a' : v > 25 ? '#f2a63b' : '#e0463c' };
  async function scene(i) {
    const sc = SCENES[i]; q('#ptitle').textContent = sc.title; q('#psub').textContent = sc.sub; body.innerHTML = ''; ch.innerHTML = ''; lesson.innerHTML = ''; meter(50);
    for (const m of sc.intro) await push(m, 250);
    ch.innerHTML = `<p>${esc(sc.ask)}</p>` + sc.opts.map(([k, t], j) => `<button data-o="${j}">${esc(t)}</button>`).join('');
  }
  ch.addEventListener('click', async e => { const b = e.target.closest('[data-o]'); if (!b) return; S().unlock(); const sc = SCENES[st.s], o = sc.opts[+b.dataset.o]; ch.innerHTML = '';
    st.tries.push(o[0]); save(); await push(['me', o[1]], 0); for (const m of o[2]) await push(m, 300); meter(o[4]);
    if (o[0] === 's') { st.done[st.s] = 1; save(); S().chime(); confetti(q('.phone'), 14);
      lesson.innerHTML = `<div class="fexp g"><b>That's speaking your truth 💚</b><p>${esc(o[3])}</p><button class="btn" id="cont">${st.s < SCENES.length - 1 ? 'Next chat: Mumma' : 'Build my own I-statement'}</button></div>`;
      q('#cont').onclick = () => { if (st.s < SCENES.length - 1) { st.s++; save(); scene(st.s) } else { st.s = SCENES.length; save(); builder() } } }
    else { lesson.innerHTML = `<div class="fexp ${o[0] === 'a' ? 'r' : 'y'}"><b>${o[0] === 'a' ? 'Ouch. That got heated.' : 'Hmm. Nothing changed.'}</b><p>${esc(o[3])}</p><button class="btn" id="rw">Rewind and try again</button></div>`;
      q('#rw').onclick = () => scene(st.s) } });
  function builder() {
    q('.phone').classList.add('hide'); q('.meterrow').classList.add('hide'); lesson.innerHTML = '';
    const b = store.istate || {f: 'left out', w: '', n: ''};
    q('#builder').innerHTML = `<div class="mini"><h3 class="th" style="margin-top:0">Build your I-statement</h3><p>The magic formula Gigi used: <b>I feel… when… Could we…?</b> It talks about you, not about blaming them.</p>
      <p><b>I feel</b></p><div class="because" id="ff">${['left out', 'hurt', 'ignored', 'confused', 'pressured', 'stressed', 'not okay'].map(x => `<button aria-pressed="${b.f === x}">${x}</button>`).join('')}</div>
      <p><label for="iw"><b>when…</b></label><input type="text" id="iw" maxlength="80" placeholder="no one replied to my message" value="${esc(b.w)}"></p>
      <p><label for="in"><b>Could we…?</b></label><input type="text" id="in" maxlength="80" placeholder="talk at lunch" value="${esc(b.n)}"></p>
      <div class="preview"><div class="msgb me" id="iprev"></div></div><p><button class="btn ghost" id="icopy">Copy my message</button> <span id="icm" style="font-size:13px;color:#0faaa1"></span></p>
      <p style="font-size:13.5px;color:#6c6178">Saved privately in your profile. Badge earned: Truth speaker.</p><p><button class="btn ghost" id="replay">Replay the chats</button> <button class="btn pink" data-go="c2-acts">Back to activities</button></p></div>`;
    const upd = () => { b.w = q('#iw').value; b.n = q('#in').value; store.istate = b; save(); q('#iprev').textContent = `I feel ${b.f} when ${b.w || '…'}. Could we ${b.n || '…'}?` };
    q('#ff').onclick = e => { const x = e.target.closest('button'); if (!x) return; b.f = x.textContent; qa('#ff button').forEach(y => y.setAttribute('aria-pressed', y === x)); upd(); S().tone(700, .12, 'sine', .03) };
    q('#iw').oninput = upd; q('#in').oninput = upd; upd();
    q('#icopy').onclick = () => navigator.clipboard.writeText(q('#iprev').textContent).then(() => q('#icm').textContent = 'Copied', () => q('#icm').textContent = 'Copy is blocked here.');
    q('#replay').onclick = () => { delete store.st_chat; save(); chat() };
    store.done.chat = 1; save();
  }
  if (st.s >= SCENES.length) builder(); else scene(st.s);
}

window.ACTS = Object.assign(window.ACTS || {}, {hub, pieSVG, confetti, frame});
ACTS.routes = Object.assign(ACTS.routes || {}, {storm, mood, flags, chat}); ACTS.chapterOf = Object.assign(ACTS.chapterOf || {}, {storm: 1, mood: 1, flags: 2, chat: 2});
ACTS.info = Object.assign(ACTS.info || {}, INFO0); ACTS.badge = Object.assign(ACTS.badge || {}, BADGE0);
}
