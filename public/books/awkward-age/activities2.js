/* eslint-disable */
/* Activities for Chapters 3–9 and the Epilogue. State is saved in the reader's profile via platform.js. */
{
const A = () => window.APP, S = () => A().S;
const app = document.getElementById('app');
const q = s => app.querySelector(s), qa = s => [...app.querySelectorAll(s)];
const esc = s => A().esc(s);
const sv = () => A().save();
const st = (k, init) => { const s = A().store; if (!s[k] || typeof s[k] !== 'object') s[k] = init(); return s[k] };
const done = k => { const s = A().store; if (!s.done[k]) { s.done[k] = 1; sv() } };
const frame = (ch, title, lead, body) => `<section class="screen"><button class="back" data-go="c${ch}-acts">← Activities</button><div class="panel act"><h2>${title}</h2><p class="lead">${lead}</p>${body}</div></section>`;
const boom = el => { ACTS.confetti(el || q('.panel'), 22); S().chime() };
const finale = (msg, badge, next) => `<div class="mini fin"><p class="big">${msg}</p><p><b>Badge earned: ${badge}.</b> It’s saved in your profile.</p><p>${next ? `<button class="btn pink" data-go="${next[0]}">${next[1]}</button> ` : ''}<button class="btn ghost" data-go="profile">🏅 My badges</button></p></div>`;
const shuffle = a => a.map(x => [Math.random(), x]).sort((p, r) => p[0] - r[0]).map(x => x[1]);

/* ================= Ch3: Privacy Shield Lab ================= */
const SET = [
  ['priv', 'Private account', 'Only people you approve see your posts.'],
  ['loc', 'Hide location on posts', 'No live location, no geotags on selfies.'],
  ['school', 'No school name or uniform in photos/bio', 'Strangers can\'t work out where to find you.'],
  ['dm', 'Only friends can DM me', 'Message requests from strangers stay closed.'],
  ['pwd', 'Strong password', 'Three random words + number + symbol.'],
  ['twofa', 'Two-factor authentication', 'A second code is needed to log in.'],
  ['otp', 'I never share OTPs or passwords', 'Not even with “Instagram Support”.'],
  ['future', '“Future-self check” before posting', 'Would I be okay with this in 5 years?']];
const THREATS = [
  ['A stranger DMs: “hey cutie where do u live?”', ['dm', 'loc'], 'Stranger can\'t message you, and your posts don\'t reveal where you are.'],
  ['A fake “prize” link tries to steal your login', ['pwd', 'twofa', 'otp'], 'Even if someone guesses your password, they still need the second code you never share.'],
  ['Someone in the comments recognises your school', ['school', 'priv'], 'Strangers can\'t see your posts or spot your school.'],
  ['A troll account screenshots your stories', ['priv'], 'Only approved followers can see your stories.'],
  ['An old post resurfaces during college admissions', ['future'], 'You thought before posting, so there\'s nothing to regret. Your digital footprint is clean.']];
function shield() {
  const s = st('st_shield', () => ({on: {}, tested: 0}));
  const pct = () => Math.round(SET.filter(x => s.on[x[0]]).length / SET.length * 100);
  app.innerHTML = frame(3, 'Privacy Shield Lab', 'Set up Gigi\'s profile like a cyber-smart girl. Switch on the settings that protect her, then run the test and see which threats bounce off.',
  `<div class="shieldlab"><div class="profile"><div class="pava">G</div><b>@gigi.draws</b><span>sketches · sunsets · samosas</span>
    <svg class="shieldsvg" viewBox="0 0 100 120"><defs><clipPath id="sc"><path d="M50 4 92 20v34c0 30-18 50-42 62C26 104 8 84 8 54V20z"/></clipPath></defs>
    <path d="M50 4 92 20v34c0 30-18 50-42 62C26 104 8 84 8 54V20z" fill="#efe8f4" stroke="#674b9b" stroke-width="3"/>
    <rect id="sfill" x="0" y="120" width="100" height="120" fill="url(#sg2)" clip-path="url(#sc)"/><defs><linearGradient id="sg2" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#4cb9c1"/><stop offset="1" stop-color="#674b9b"/></linearGradient></defs>
    <text id="spct" x="50" y="70" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="22" fill="#2a2233">0%</text></svg></div>
    <div class="toggles">${SET.map(([k, t, d]) => `<label class="tg"><input type="checkbox" data-k="${k}"${s.on[k] ? ' checked' : ''}><span class="sw2"></span><span><b>${t}</b><small>${d}</small></span></label>`).join('')}</div></div>
    <p style="text-align:center;margin-top:14px"><button class="btn pink" id="run">Run the shield test</button></p><div id="res"></div>`);
  const upd = () => { const p = pct(); q('#sfill').setAttribute('y', 120 - p * 1.2); q('#spct').textContent = p + '%'; sv() };
  upd();
  q('.toggles').addEventListener('change', e => { const k = e.target.dataset.k; if (!k) return; S().unlock(); s.on[k] = e.target.checked; S().tone(e.target.checked ? 880 : 440, .12, 'sine', .04); upd() });
  q('#run').onclick = async () => { S().unlock(); const res = q('#res'); res.innerHTML = '<div class="threats"></div>'; const box = res.firstChild; let blocked = 0;
    for (const [t, need, why] of THREATS) {
      const ok = need.every(k => s.on[k]); if (ok) blocked++;
      box.insertAdjacentHTML('beforeend', `<div class="threat ${ok ? 'ok' : 'no'}"><span class="ic">${ok ? '🛡️' : '⚠️'}</span><div><b>${esc(t)}</b><p>${ok ? 'Blocked! ' + esc(why) : 'Got through. Turn on: ' + need.filter(k => !s.on[k]).map(k => SET.find(x => x[0] === k)[1]).join(', ') + '.'}</p></div></div>`);
      ok ? S().tone(990, .15, 'sine', .04) : S().tone(260, .25, 'triangle', .05); await new Promise(r => setTimeout(r, 550)) }
    if (blocked === THREATS.length) { done('shield'); res.insertAdjacentHTML('beforeend', finale('All 5 threats bounced off. Gigi\'s profile is cyber safe! 🛡️', 'Shield builder', ['phish', 'Next: Spot the Phish'])); boom() }
    else res.insertAdjacentHTML('beforeend', `<p class="now" style="font-size:14px">${blocked} of ${THREATS.length} blocked. Switch on the missing settings and test again.</p>`);
    res.scrollIntoView({behavior: 'smooth', block: 'start'}) };
}

/* ================= Ch3: Spot the Phish ================= */
const PHISH = [
  {from: 'PrizeZone 🎁', kind: 'DM', parts: ['Congrats!! U won an iPhone 15 🎁 Claim in ', ['10 mins', 'Rushing you is a trick, so you don\'t stop to think.'], ': ', ['bit.ly/fr33-ph0ne', 'Strange short link with odd spellings.'], '. ', ['Enter your Insta password to verify', 'No real prize ever needs your password.']]},
  {from: 'Instagram Support ✔', kind: 'DM', parts: [['Instagram Support', 'Real support doesn\'t DM you. Anyone can add a tick emoji to a name.'], ': Your account will be ', ['DELETED today', 'Scary deadlines are a classic phishing move.'], '. ', ['Send us the OTP', 'Never share an OTP with anyone, ever.'], ' we just sent you.']},
  {from: 'cutie_rahul_15', kind: 'DM', parts: ['hey ur so pretty 😍 ', ['im 15 too', 'You can\'t check anyone\'s real age online.'], '. ', ['dont tell ur parents we talk ok?', 'Asking for secrets is a big red flag. Tell a trusted adult.'], ' ', ['send a pic?', 'Never send photos to people you don\'t know in real life.']]},
  {from: 'Riha 💜', kind: 'chat', parts: ['hey! did u finish the science project? 📚 call me after dinner']},
  {from: 'School Fees Dept', kind: 'SMS', parts: ['Your school fee ', ['payment FAILED', 'Panic message. Check with your parents or the school office directly.'], '. Pay now: ', ['schoool-fees.co', 'Look closely: “schoool” has an extra o. Fake websites copy real names.'], ' to avoid penalty.']}];
function phish() {
  const s = st('st_phish', () => ({i: 0, found: {}, score: 0}));
  app.innerHTML = frame(3, 'Spot the Phish', 'Scammers hide traps inside friendly-looking messages. Tap every suspicious part you can find. If a message is safe, say so!',
    `<div class="inbox" id="inbox"></div><div id="pex" aria-live="polite"></div>`);
  const draw = () => {
    if (s.i >= PHISH.length) { done('phish'); q('#inbox').innerHTML = ''; q('#pex').innerHTML = `<div class="mini fin"><p class="big">You found ${s.score} warning signs! 🎣</p>
      <div class="rules"><b>Gigi's 4-step rule</b><ol><li><b>Pause</b>, don't click.</li><li><b>Check</b> the sender and the link.</li><li><b>Never share</b> passwords or OTPs.</li><li><b>Tell</b> a trusted adult, then block and report.</li></ol></div>
      <p><b>Badge earned: Phish spotter.</b></p><p><button class="btn ghost" id="again">Play again</button> <button class="btn pink" data-go="c3-acts">Back to activities</button></p></div>`; boom();
      q('#again').onclick = () => { delete A().store.st_phish; sv(); phish() }; return }
    const m = PHISH[s.i], flags = m.parts.filter(x => Array.isArray(x)).length;
    q('#inbox').innerHTML = `<div class="pmsg ${m.kind}"><div class="ph"><span class="av">${esc(m.from[0])}</span><div><b>${esc(m.from)}</b><small>${m.kind === 'SMS' ? 'Text message' : m.kind === 'chat' ? 'Chat' : 'Message request'}</small></div><span class="cnt">${s.i + 1}/${PHISH.length}</span></div>
      <p class="pbody2">${m.parts.map((x, j) => Array.isArray(x) ? `<span class="trap" data-j="${j}">${esc(x[0])}</span>` : `<span class="safe">${esc(x)}</span>`).join('')}</p></div>
      <div class="prow"><span id="pc">${flags ? `0 of ${flags} found` : 'Any traps here?'}</span><button class="btn ghost" id="psafe">Looks safe</button><button class="btn" id="pdone">Done</button></div>`;
    q('#pex').innerHTML = ''; let got = 0;
    q('.pbody2').onclick = e => { S().unlock(); const t = e.target.closest('.trap');
      if (!t) { const sp = e.target.closest('.safe'); if (sp) { sp.classList.remove('nope'); void sp.offsetWidth; sp.classList.add('nope'); S().tone(300, .12, 'triangle', .03) } return }
      if (t.classList.contains('hit')) return; t.classList.add('hit'); got++; s.score++; sv(); S().tone(880 + got * 120, .15, 'sine', .04);
      q('#pc').textContent = `${got} of ${flags} found`; q('#pex').insertAdjacentHTML('beforeend', `<div class="tip">🚩 <b>${esc(m.parts[t.dataset.j][0])}:</b> ${esc(m.parts[t.dataset.j][1])}</div>`) };
    const finish = safeSaid => { qa('.trap:not(.hit)').forEach(t => { t.classList.add('miss'); q('#pex').insertAdjacentHTML('beforeend', `<div class="tip miss">Missed: <b>${esc(m.parts[t.dataset.j][0])}</b>. ${esc(m.parts[t.dataset.j][1])}</div>`) });
      const verdict = !flags ? (safeSaid ? '✅ Right, this one is a normal message from a friend.' : '✅ This one was safe: a real friend, no links, no secrets.') : (safeSaid ? '⚠️ Careful! This one had traps.' : got === flags ? '🎉 You caught them all!' : 'Good effort. Check what you missed above.');
      q('#pex').insertAdjacentHTML('afterbegin', `<div class="tip v">${verdict}</div>`); q('.prow').innerHTML = `<button class="btn" id="pnext">${s.i === PHISH.length - 1 ? 'See my result' : 'Next message'}</button>`;
      q('#pnext').onclick = () => { s.i++; sv(); draw() } };
    q('#psafe').onclick = () => finish(true); q('#pdone').onclick = () => finish(false);
  };
  draw();
}

/* ================= Ch4: Puberty Planet Passport ================= */
const PLANETS = [
  ['hq', 'Hormone HQ', '#c9b3ef', [['Puberty starts when the pituitary gland (the boss!) sends hormone messages.', 1, 'The pituitary gland is the “boss” that tells your body it\'s time to grow up.'], ['Hormones only affect your mood.', 0, 'Hormones are messengers for growth, skin, sweat, periods and moods too.']]],
  ['buds', 'Breast Bud Bay', '#f4a6bd', [['One side growing faster than the other is totally fine.', 1, 'Very common! They usually even out over time.'], ['There is one “right” breast size.', 0, 'Every size is normal. Bodies grow at their own pace.']]],
  ['sweat', 'Sweat Squad', '#7fcfd3', [['Body odour means you are dirty.', 0, 'Not dirty, just growing! Sweat glands get busier during puberty.'], ['Bathing daily and cotton clothes help with sweat.', 1, 'Also use deodorant and change socks and innerwear daily.']]],
  ['skin', 'Skin Drama Zone', '#f6c330', [['Popping pimples makes them go away faster.', 0, 'Popping can make them worse and leave scars. Hands off!'], ['Even oily skin needs a light moisturiser.', 1, 'Dry skin makes more oil, which means more pimples.']]],
  ['grow', 'Growth Spurt Station', '#8fd3a8', [['Growing pains in the legs can happen during a growth spurt.', 1, 'Stretching, rest and a warm bath can help.'], ['Everyone grows at the same age.', 0, 'Some start early, some late. All on time for their body.']]],
  ['mood', 'Mood Swing Museum', '#e0a2d6', [['Mood swings mean something is wrong with you.', 0, 'They\'re a normal part of hormone changes. Feel it, don\'t fight it.'], ['Sleep and food can affect your mood.', 1, 'Less sleep means more mood swings. Balance helps!']]]];
function passport() {
  const s = st('st_pass', () => ({stamps: {}}));
  app.innerHTML = frame(4, 'Puberty Planet Passport', 'Gigi\'s dream took her across Puberty Planet. Visit every station, decide Myth or Fact for each card, and collect all 6 stamps.',
    `<div class="space" id="space">${PLANETS.map(([k, t, c], i) => `<button class="planet${s.stamps[k] ? ' stamped' : ''}" data-k="${k}" style="--c:${c};left:${[8, 38, 70, 14, 46, 76][i]}%;top:${[10, 4, 14, 56, 50, 58][i]}%"><i></i><span>${t}</span></button>`).join('')}<div class="rocket">🚀</div></div>
    <div class="pp"><b>My passport</b><div class="stamps">${PLANETS.map(([k, t, c]) => `<span class="stamp2${s.stamps[k] ? ' on' : ''}" style="--c:${c}">${t.split(' ')[0]}</span>`).join('')}</div></div><div id="pfin"></div>`);
  const check = () => { if (PLANETS.every(p => s.stamps[p[0]])) { done('passport'); q('#pfin').innerHTML = finale('Passport complete! You\'re a certified Puberty Planet explorer. 🌍', 'Planet explorer', ['glowkit', 'Next: My Glow-Up Kit']); boom() } };
  check();
  q('#space').onclick = e => { const b = e.target.closest('.planet'); if (!b) return; S().unlock(); const P = PLANETS.find(p => p[0] === b.dataset.k);
    const n = document.createElement('div'); let flipped = 0;
    n.innerHTML = `<h3 class="th" style="margin-top:0;color:${P[2]}">${P[1]}</h3><p style="margin:0 0 10px;color:#5a5163">Myth or fact? Decide, then see the answer.</p>${P[3].map(([t, f, w], i) => `<div class="mf" data-i="${i}"><p class="st">${esc(t)}</p><div class="mfb"><button data-a="0">Myth</button><button data-a="1">Fact</button></div><div class="ans"></div></div>`).join('')}`;
    const close = A().sheet(n);
    n.addEventListener('click', ev => { const btn = ev.target.closest('[data-a]'); if (!btn) return; const card = btn.closest('.mf'); if (card.classList.contains('done')) return; const [t, f, w] = P[3][card.dataset.i]; const ok = +btn.dataset.a === f;
      card.classList.add('done', ok ? 'good' : 'meh'); card.querySelector('.ans').innerHTML = `<b>${f ? 'FACT' : 'MYTH'}</b> ${ok ? '✓' : ''} ${esc(w)}`; ok ? S().chime(880) : S().tone(400, .2, 'sine', .03);
      if (++flipped === P[3].length) { s.stamps[P[0]] = 1; sv(); setTimeout(() => { close(); passport(); S().chime(660) }, 1500) } }) };
}

/* ================= Ch4: My Glow-Up Kit ================= */
const KIT4 = [['wash', '🧼', 'Mild face wash', 'both', 'Twice a day, gently. No scrubbing like you\'re washing bhindi!'], ['moist', '🧴', 'Light moisturiser', 'both', 'Even oily skin needs it.'], ['spf', '🧢', 'Teen-safe sunscreen (SPF)', 'am', 'Sun makes pimples redder and darker.'],
  ['deo', '🌸', 'Deodorant', 'am', 'Sweat Squad approved.'], ['cotton', '👕', 'Cotton clothes', 'am', 'Lets skin breathe.'], ['water', '💧', 'Water bottle', 'both', 'Hydrate + glow.'], ['fruit', '🍎', 'Fruits & veggies', 'both', 'Skin and mood both thank you.'],
  ['sleep', '😴', '8+ hours of sleep', 'pm', 'Less sleep = more mood swings.'], ['journal', '📓', 'Mood journal', 'pm', 'Your secret bestie. No judgement.'],
  ['pop', '🫣', 'Popping pimples', 'no', 'Makes them worse and leaves scars.'], ['masks', '🎭', '5 face masks in one week', 'no', 'Overdoing it irritates skin. Skincare is self-care, not punishment.'], ['scrub', '🪥', 'Harsh scrubbing', 'no', 'Be gentle. Your skin is growing too.']];
function glowkit() {
  const s = st('st_glow', () => ({am: [], pm: [], days: []}));
  const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const render = () => {
    app.innerHTML = frame(4, 'My Glow-Up Kit', 'Build Gigi-approved morning and night routines. Tap an item, then tap ☀️ Morning or 🌙 Night. Watch out for the traps!',
    `<div class="kitgrid">${KIT4.map(([k, e, t]) => `<button class="kitem${s.am.includes(k) || s.pm.includes(k) ? ' used' : ''}" data-k="${k}"><span>${e}</span>${t}</button>`).join('')}</div>
    <div class="rout"><div class="rcol" data-slot="am"><h4>☀️ Morning</h4><div>${s.am.map(k => chip(k, 'am')).join('') || '<i>Tap an item, then here</i>'}</div></div><div class="rcol" data-slot="pm"><h4>🌙 Night</h4><div>${s.pm.map(k => chip(k, 'pm')).join('') || '<i>Tap an item, then here</i>'}</div></div></div>
    <div id="gtip" class="now" style="font-size:14px;min-height:1.4em" aria-live="polite"></div>
    <div class="mini"><b>7-day glow streak</b> <span style="color:#6c6178;font-size:13px">Tap a day when you followed your routine.</span><div class="streak">${DAYS.map((d, i) => `<button data-d="${i}" aria-pressed="${!!s.days[i]}">${d}</button>`).join('')}</div><div id="gfin"></div></div>`);
    if (s.am.length >= 3 && s.pm.length >= 3 && s.days.filter(Boolean).length >= 1) { done('glowkit'); q('#gfin').innerHTML = `<p style="color:#0faaa1;font-weight:700;margin:10px 0 0">Routine ready! Badge earned: Glow-up pro ✨</p>` }
  };
  const chip = (k, slot) => { const it = KIT4.find(x => x[0] === k); return `<button class="rchip" data-rm="${k}" data-slot="${slot}">${it[1]} ${it[2]} ×</button>` };
  let sel = null; render();
  app.onclick = null;
  q('section').parentElement.addEventListener('click', function h(e) {
    if (!q('.kitgrid')) return app.removeEventListener('click', h);
    const it = e.target.closest('.kitem'); if (it) { S().unlock(); qa('.kitem').forEach(x => x.classList.toggle('sel', x === it)); sel = it.dataset.k; const k = KIT4.find(x => x[0] === sel); q('#gtip').textContent = k[3] === 'no' ? `Hmm… ${k[2]}? Tap a slot to see what Dr. Bloom says.` : `Add “${k[2]}” to Morning or Night.`; return }
    const rm = e.target.closest('[data-rm]'); if (rm) { s[rm.dataset.slot] = s[rm.dataset.slot].filter(x => x !== rm.dataset.rm); sv(); render(); return }
    const sl = e.target.closest('.rcol'); if (sl && sel) { const k = KIT4.find(x => x[0] === sel), slot = sl.dataset.slot;
      if (k[3] === 'no') { q('#gtip').innerHTML = `<b style="color:#d6455d">Skip it!</b> ${esc(k[4])}`; S().tone(300, .2, 'triangle', .04); sel = null; qa('.kitem').forEach(x => x.classList.remove('sel')); return }
      if (k[3] !== 'both' && k[3] !== slot) { q('#gtip').innerHTML = `Better at ${k[3] === 'am' ? 'morning' : 'night'}: ${esc(k[4])}`; S().tone(500, .15, 'sine', .03); return }
      if (!s[slot].includes(sel)) s[slot].push(sel); sv(); S().chime(700 + s[slot].length * 40); sel = null; render(); q('#gtip').innerHTML = `<b style="color:#0faaa1">Nice!</b> ${esc(k[4])}`; return }
    const d = e.target.closest('[data-d]'); if (d) { s.days[d.dataset.d] = !s.days[d.dataset.d]; sv(); S().tone(880, .12, 'sine', .04); render() } });
}

/* ================= Ch5: Cycle K-Drama ================= */
const EPIS = [['Miss Flowna', 'Episode 1 · The Letting Go Episode', 'Menstrual phase · about days 1–5', '#e0463c', 'The uterus clears out its old lining. Cramps, low energy and bloating can happen. Rest, a hot water bottle and comfy clothes help.'],
  ['Princess Growita', 'Episode 2 · Fresh Start', 'Follicular phase · about days 6–13', '#8fd3a8', 'A new egg grows and energy comes back. Great time to start something new, move your body and hydrate.'],
  ['Queen Ovulene', 'Episode 3 · Main Character Entry', 'Ovulation · around day 14', '#f6c330', 'The egg is released. Hormones peak: confidence, glow and clear thinking. Plan that presentation!'],
  ['Duchess Moodyana', 'Episode 4 · The Waiting Game', 'Luteal phase · about days 15–28', '#9a7fd1', 'Hormones drop if there is no pregnancy. Cravings, bloating, tears (PMS) can show up. Be extra kind to yourself.']];
function cycle() {
  const s = st('st_cyc', () => ({slots: [null, null, null, null]}));
  const order = shuffle([0, 1, 2, 3]);
  app.innerHTML = frame(5, 'Cycle K-Drama', 'Tale of the Uterus: Blood, Mood & Chocolate. Put the four lead actors in the right episode order around the cycle wheel. Tap a star, then tap an empty episode slot.',
    `<div class="cycwrap"><svg class="wheel" viewBox="0 0 300 300"><circle cx="150" cy="150" r="118" fill="none" stroke="#efe8f4" stroke-width="40"/>${EPIS.map((e, i) => { const a0 = (i * 90 - 90) * Math.PI / 180, a1 = ((i + 1) * 90 - 90) * Math.PI / 180, r = 118;
      return `<path class="seg${s.slots[i] != null ? ' on' : ''}" data-i="${i}" d="M${150 + r * Math.cos(a0)} ${150 + r * Math.sin(a0)} A${r} ${r} 0 0 1 ${150 + r * Math.cos(a1)} ${150 + r * Math.sin(a1)}" stroke="${s.slots[i] != null ? EPIS[s.slots[i]][3] : '#e6def0'}" stroke-width="40" fill="none"/>` }).join('')}
      ${[0, 1, 2, 3].map(i => { const a = (i * 90 - 45) * Math.PI / 180; return `<text x="${150 + 118 * Math.cos(a)}" y="${150 + 118 * Math.sin(a) + 5}" text-anchor="middle" class="wl">Ep ${i + 1}</text>` }).join('')}
      <text x="150" y="146" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="15" fill="#674b9b">My cycle</text><text x="150" y="166" text-anchor="middle" font-size="11" fill="#6c6178">Day 1 starts at the top</text></svg>
    <div class="cast">${order.map(i => `<button class="actor${s.slots.includes(i) ? ' placed' : ''}" data-a="${i}" style="--c:${EPIS[i][3]}"><b>${EPIS[i][0]}</b></button>`).join('')}</div></div>
    <div id="cinfo" aria-live="polite"></div><div class="eps">${s.slots.map((a, i) => a != null ? epcard(a) : '').join('')}</div><div id="cfin"></div>`);
  let sel = null;
  const fin = () => { if (s.slots.every((a, i) => a === i)) { done('cycle'); q('#cfin').innerHTML = finale('Season complete! Every body\'s cycle length is different, and tracking it helps you know yours. 🎬', 'Cycle star', ['crown', 'Next: Design your Ovulene Crown']); boom() } };
  fin();
  q('.cast').onclick = e => { const b = e.target.closest('.actor'); if (!b || b.classList.contains('placed')) return; S().unlock(); sel = +b.dataset.a; qa('.actor').forEach(x => x.classList.toggle('sel', x === b)); q('#cinfo').innerHTML = `<p class="now" style="font-size:14px">Where does <b>${EPIS[sel][0]}</b> appear? Tap an episode on the wheel.</p>` };
  q('.wheel').onclick = e => { const p = e.target.closest('.seg'); if (!p || sel == null) return; const i = +p.dataset.i;
    if (i === sel) { s.slots[i] = sel; sv(); S().chime(600 + i * 120); cycle(); q('#cinfo').innerHTML = `<p class="now" style="font-size:14px;color:#0faaa1"><b>Yes!</b> ${EPIS[i][0]} stars in ${EPIS[i][1]}.</p>` }
    else { S().tone(330, .2, 'triangle', .04); q('#cinfo').innerHTML = `<p class="now" style="font-size:14px">Not quite. Hint: ${EPIS[sel][0]} ${['clears out the old lining, so she opens the season', 'arrives right after the clean-up', 'is the big entry in the middle', 'comes last, with all the feels'][sel]}.</p>` } };
}
const epcard = i => `<div class="epc" style="--c:${EPIS[i][3]}"><b>${EPIS[i][0]}</b><span>${EPIS[i][1]} · ${EPIS[i][2]}</span><p>${EPIS[i][4]}</p></div>`;

/* ================= Ch5: Design your Ovulene Crown ================= */
const POWER = ['Confident', 'Energetic', 'Smart', 'Glowing', 'Kind', 'Brave', 'Creative', 'Funny', 'Strong'];
const GEMS = ['#f6c330', '#e41e66', '#4cb9c1', '#9a7fd1', '#4caf6a', '#ff8a3d'];
function crownSVG(c) {
  const shapes = ['M20 90 L30 30 L60 65 L90 15 L120 65 L150 30 L160 90 Z', 'M20 90 Q40 20 60 70 Q90 0 120 70 Q140 20 160 90 Z', 'M20 90 L25 45 L55 60 L70 25 L90 55 L110 25 L125 60 L155 45 L160 90 Z'];
  const gemsAt = [[30, 30], [90, 15], [150, 30], [60, 65], [120, 65]];
  return `<svg viewBox="0 0 180 110" class="crownsvg"><defs><linearGradient id="cg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffe58a"/><stop offset="1" stop-color="#e5a91e"/></linearGradient></defs>
    <path d="${shapes[c.shape]}" fill="url(#cg)" stroke="#c48a10" stroke-width="2"/><rect x="18" y="86" width="144" height="16" rx="6" fill="#e5a91e"/>
    ${gemsAt.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="7" fill="${GEMS[(c.gem + i) % GEMS.length]}" stroke="#fff" stroke-width="2"/>`).join('')}
    <text x="90" y="98" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="9" fill="#7a5200">${esc((c.words || []).join(' · ')).slice(0, 40)}</text></svg>`;
}
function crown() {
  const s = st('st_crown', () => ({shape: 0, gem: 0, words: ['Confident'], win: ''}));
  const render = () => {
    app.innerHTML = frame(5, 'Design Your Ovulene Crown', 'Queen Ovulene is the queen of confidence. Design your own crown, pick your power words, and write one thing you did amazingly well.',
    `<div class="crownwrap"><div class="crownview">${crownSVG(s)}<div class="sparks"></div></div><div>
     <p><b>Crown shape</b></p><div class="because">${['Spikes', 'Waves', 'Royal'].map((t, i) => `<button data-sh="${i}" aria-pressed="${s.shape === i}">${t}</button>`).join('')}</div>
     <p><b>Gem colours</b></p><div class="gems">${GEMS.map((g, i) => `<button data-g="${i}" style="background:${g}" aria-pressed="${s.gem === i}" aria-label="Gem colour ${i + 1}"></button>`).join('')}</div>
     <p><b>Power words</b> <small style="color:#6c6178">(up to 4)</small></p><div class="because">${POWER.map(w => `<button data-w="${w}" aria-pressed="${s.words.includes(w)}">${w}</button>`).join('')}</div>
     <p><label for="win"><b>One thing I did amazingly well</b></label><input type="text" id="win" maxlength="70" placeholder="I nailed my science quiz and helped my friend" value="${esc(s.win)}"></p></div></div>
     <div class="mini" id="cardo"><p class="aff">“I shine with confidence. I own the spotlight. I use my energy for good, and my thoughts are clear. My body is amazing. My mind is strong. I am in my Ovulene Era. Slay Mode On!”</p><p id="winl" style="text-align:center;font-weight:700;color:#674b9b">${s.win ? '👑 ' + esc(s.win) : ''}</p><p style="text-align:center"><button class="btn pink" id="crw">Crown me!</button></p></div>`);
  };
  render();
  const root = app;
  const h = e => { if (!q('.crownwrap')) return root.removeEventListener('click', h);
    const b = e.target.closest('[data-sh],[data-g],[data-w],#crw'); if (!b) return; S().unlock();
    if (b.dataset.sh) s.shape = +b.dataset.sh; else if (b.dataset.g) s.gem = +b.dataset.g;
    else if (b.dataset.w) { const w = b.dataset.w; s.words = s.words.includes(w) ? s.words.filter(x => x !== w) : s.words.length < 4 ? [...s.words, w] : s.words }
    else if (b.id === 'crw') { s.win = q('#win').value.trim(); sv(); done('crown'); render(); boom(q('.crownview')); q('#cardo').insertAdjacentHTML('beforeend', '<p style="text-align:center;color:#0faaa1;font-weight:700">Badge earned: Ovulene era 👑</p>'); return }
    s.win = q('#win').value; sv(); S().tone(700 + Math.random() * 300, .12, 'sine', .03); render() };
  root.addEventListener('click', h);
}

/* ================= Ch6: Pack Your Period Kit ================= */
const BAG = [['pads', '🩹', '2 sanitary pads', 1, 'Always carry 2, not 1. One extra, ek saviour!'], ['undies', '🩲', 'Spare underwear', 1, 'Breathable cotton is best.'], ['zip', '🛍️', 'Ziplock bag', 1, 'For wrapping a used pad when there\'s no proper bin.'],
  ['tissue', '🧻', 'Tissues / toilet paper', 1, 'Wrap it right, bin it tight.'], ['sani', '🧴', 'Hand sanitiser', 1, 'Clean hands before and after changing.'], ['bottle', '💧', 'Water bottle', 1, 'Stay hydrated, feel better.'],
  ['choc', '🍫', 'Dark chocolate', 1, 'For comfort and to lift your mood.'], ['onepad', '1️⃣', 'Just 1 pad', 0, 'One pad isn\'t enough for a long day. Pack two!'], ['jeans', '👖', 'Tight jeans', 0, 'Comfy undies + track pants. No jeans, please!'],
  ['perfume', '🌺', 'Strong perfume “down there”', 0, 'Plain lukewarm water is enough. No harsh products.']];
const TRIP = [['It\'s been 5 hours on the bus. Time to change!', ['pads', 'sani'], 'Change every 4–6 hours. 8+ hours can lead to rashes and infection.'], ['The washroom has no covered bin.', ['zip', 'tissue'], 'Roll it, wrap it, ziplock it, and bin it later. Never flush a pad!'],
  ['Cramps and a low mood kick in.', ['choc', 'bottle'], 'Comfort and water help. Tell a teacher if the pain is bad.'], ['A small leak on the way back.', ['undies'], 'No panic: a spare pair saves the day.']];
function kit() {
  const s = st('st_kit', () => ({inbag: [], step: -1}));
  const render = () => {
    const ess = BAG.filter(b => b[3]).length, got = s.inbag.filter(k => BAG.find(b => b[0] === k)[3]).length;
    app.innerHTML = frame(6, 'Pack Your Period Kit', 'School trip tomorrow! Help Gigi pack her pouch so the trip doesn\'t end like last time. Tap items to pack or unpack them.',
    `<div class="bagwrap"><div class="shelf">${BAG.map(([k, e, t]) => `<button class="kitem${s.inbag.includes(k) ? ' used' : ''}" data-b="${k}"><span>${e}</span>${t}</button>`).join('')}</div>
     <div class="pouch"><div class="zip"></div><b>Gigi's pouch</b><div class="inb">${s.inbag.map(k => `<span>${BAG.find(b => b[0] === k)[1]}</span>`).join('') || '<i>empty</i>'}</div><div class="meter2"><i style="width:${got / ess * 100}%"></i></div><small>${got}/${ess} essentials</small></div></div>
     <div id="ktip" class="now" style="font-size:14px;min-height:1.4em" aria-live="polite"></div>
     <p style="text-align:center"><button class="btn pink" id="go" ${got < 5 ? 'disabled' : ''}>Start the trip 🚌</button></p><div id="trip"></div>`);
  };
  render();
  const h = async e => { if (!q('.bagwrap')) return app.removeEventListener('click', h);
    const b = e.target.closest('[data-b]'); if (b) { S().unlock(); const it = BAG.find(x => x[0] === b.dataset.b); const k = it[0];
      if (s.inbag.includes(k)) s.inbag = s.inbag.filter(x => x !== k); else { if (!it[3]) { q('#ktip').innerHTML = `<b style="color:#d6455d">Leave it out:</b> ${esc(it[4])}`; S().tone(300, .2, 'triangle', .04); return } s.inbag.push(k) }
      sv(); render(); q('#ktip').innerHTML = s.inbag.includes(k) ? `<b style="color:#0faaa1">Packed!</b> ${esc(it[4])}` : 'Unpacked.'; S().chime(600 + s.inbag.length * 50); return }
    if (e.target.id === 'go') { const t = q('#trip'); t.innerHTML = ''; let ok = 0;
      for (const [sit, need, tip] of TRIP) { const have = need.every(k => s.inbag.includes(k)); if (have) ok++;
        t.insertAdjacentHTML('beforeend', `<div class="threat ${have ? 'ok' : 'no'}"><span class="ic">${have ? '✅' : '😬'}</span><div><b>${esc(sit)}</b><p>${have ? 'Sorted! ' : 'Oops, missing: ' + need.filter(k => !s.inbag.includes(k)).map(k => BAG.find(b => b[0] === k)[2]).join(', ') + '. '}${esc(tip)}</p></div></div>`);
        have ? S().chime(800) : S().tone(280, .2, 'triangle', .04); await new Promise(r => setTimeout(r, 650)) }
      if (ok === TRIP.length) { done('kit'); t.insertAdjacentHTML('beforeend', `<div class="mini"><b>Gigi's Clean Disposal Guide</b><ol class="steps2"><li>Peel the used pad off gently.</li><li>Roll it tightly like a burrito (blood side inside!).</li><li>Wrap it in toilet paper or the original wrapper.</li><li>Put it in a covered bin for sanitary waste. Never flush it!</li></ol></div>` + finale('Trip sorted! Wrap it right, bin it tight. 🎒', 'Kit ready', ['mythjar', 'Next: The Myth Jar'])); boom() }
      t.scrollIntoView({behavior: 'smooth', block: 'start'}) } };
  app.addEventListener('click', h);
}

/* ================= Ch6: The Myth Jar ================= */
const MJ = [['Period blood is dirty.', 0, 'It\'s just old lining your body doesn\'t need. Your body saying “next cycle, please!”'], ['Change your pad every 4–6 hours.', 1, 'That\'s the safe window. Longer can cause rashes and infections.'],
  ['Periods are a sickness.', 0, 'They\'re a sign your body is working smartly.'], ['Girls shouldn\'t talk about periods.', 0, 'The “keep quiet, hush” habit is why so many never learn. Talk and teach!'],
  ['Never flush a used pad.', 1, 'It blocks pipes and harms the environment.'], ['Wash with plain lukewarm water; no harsh soap.', 1, 'Simple is best for your private area.'],
  ['It\'s okay to reuse a disposable pad.', 0, 'Never reuse a disposable pad.'], ['Not knowing is okay. Not asking is not.', 1, 'Dr. Bloom\'s golden rule. Ask your questions!'],
  ['Periods make you impure, so you can\'t go to some places.', 0, 'Periods don\'t make anyone impure. It\'s a natural body process.'], ['A menstrual cup is one option some girls choose.', 1, 'Choose what suits you best: pads, cups and more.'],
  ['You can\'t go on a school trip during your period.', 0, 'With a packed kit, you can do anything, trips included!'], ['Breathable cotton underwear is a good choice.', 1, 'Helps keep things dry and comfy.']];
function mythjar() {
  const s = st('st_mj', () => ({i: 0, m: 0, f: 0, right: 0}));
  app.innerHTML = frame(6, 'The Myth Jar', 'Breaking taboos, one card at a time. Drop each statement into the MYTH jar or the FACT jar.',
    `<div class="jars"><button class="jar myth" data-j="0"><div class="fill" style="height:${Math.min(100, s.m * 14)}%"></div><b>MYTH</b><span>${s.m}</span></button>
     <div class="mjcard" id="mjc"></div><button class="jar fact" data-j="1"><div class="fill" style="height:${Math.min(100, s.f * 14)}%"></div><b>FACT</b><span>${s.f}</span></button></div><div id="mjx" aria-live="polite"></div>`);
  const draw = () => { if (s.i >= MJ.length) { done('mythjar'); q('#mjc').innerHTML = '<p>🎉</p>'; q('#mjx').innerHTML = finale(`You sorted all ${MJ.length}, with ${s.right} spot on! Taboos: broken. 💪`, 'Taboo breaker', ['c6-acts', 'Back to activities']) + '<p style="text-align:center"><button class="btn ghost" id="again">Play again</button></p>'; boom(); q('#again').onclick = () => { delete A().store.st_mj; sv(); mythjar() }; return }
    q('#mjc').innerHTML = `<small>${s.i + 1} / ${MJ.length}</small><p>${esc(MJ[s.i][0])}</p>`; q('#mjx').innerHTML = '' };
  draw();
  q('.jars').onclick = e => { const j = e.target.closest('.jar'); if (!j || s.i >= MJ.length || q('#mjx').innerHTML) return; S().unlock(); const [t, f, w] = MJ[s.i], pick = +j.dataset.j, ok = pick === f;
    if (pick) s.f++; else s.m++; if (ok) s.right++; sv(); j.querySelector('.fill').style.height = Math.min(100, (pick ? s.f : s.m) * 14) + '%'; j.querySelector('span').textContent = pick ? s.f : s.m;
    q('#mjc').classList.add(pick ? 'dropR' : 'dropL'); ok ? S().chime(820) : S().tone(330, .2, 'triangle', .04);
    q('#mjx').innerHTML = `<div class="fexp ${ok ? 'g' : 'y'}"><b>${ok ? 'Correct!' : 'Not quite.'} It's a ${f ? 'FACT' : 'MYTH'}.</b><p>${esc(w)}</p><button class="btn" id="mjn">Next card</button></div>`;
    q('#mjn').onclick = () => { s.i++; sv(); q('#mjc').classList.remove('dropR', 'dropL'); draw() } };
}

/* ================= Ch7: Body Signal Decoder ================= */
const SIG = [['Mild cramps on day 1–2 of your period', 0, 'A little pain is normal. Your uterus is contracting.'], ['No period for 2+ months', 2, 'That\'s called amenorrhea. Check with a doctor.'],
  ['Missing a period once in your first years of periods', 1, 'Can happen while your body adjusts. Track it and tell a trusted adult.'], ['Pain so bad you skip school or can\'t sleep', 2, 'Pain that stops your life is a signal. See a doctor.'],
  ['Soaking a pad in 1–2 hours', 2, 'Very heavy bleeding (menorrhagia). See a doctor.'], ['Feeling tired and cranky before your period', 0, 'PMS in the luteal phase is common. Rest and be kind to yourself.'],
  ['Period lasting more than 7 days', 2, 'Could be a hormonal imbalance. Get it checked.'], ['Sudden facial hair and acne with missed periods', 2, 'Could be signs of PCOD/PCOS. Get tests done.'],
  ['Itching or a bad smell down there', 2, 'Could be an infection. It\'s treatable, so tell an adult and see a doctor.'], ['Skipping meals and very stressed, period a bit late', 1, 'Stress, sleep and food affect hormones. Look after yourself, track it, and talk to someone.'],
  ['No period yet at 15', 2, 'A doctor\'s visit is a good idea.'], ['Feeling bloated during your period', 0, 'Common! Warm water and light movement can help.']];
const SIGL = [['🟢', 'Usually normal'], ['🟡', 'Track it + tell an adult'], ['🔴', 'See a doctor']];
function decoder() {
  const s = st('st_dec', () => ({i: 0, right: 0}));
  app.innerHTML = frame(7, 'Body Signal Decoder', 'Your body talks; you just have to listen properly, like Maasi says. For each signal, decide what to do. No guessing from scary reels!',
    `<div class="decoder"><div class="sigcard" id="sigc"></div><div class="sigbtns">${SIGL.map(([e, t], i) => `<button data-s="${i}"><span>${e}</span>${t}</button>`).join('')}</div><div class="fprog" id="sp"></div></div><div id="sx" aria-live="polite"></div>
    <p class="now" style="font-size:12.5px;margin-top:10px">This is for learning, not diagnosis. If something worries you, talk to a parent and a doctor.</p>`);
  const draw = () => { q('#sp').innerHTML = SIG.map((_, i) => `<i class="${i < s.i ? 'ok' : ''}${i === s.i ? ' cur' : ''}"></i>`).join('');
    if (s.i >= SIG.length) { done('decoder'); q('.decoder').innerHTML = ''; q('#sx').innerHTML = finale(`You decoded ${s.right} of ${SIG.length} signals! Listening to your body = being smart, not silly. 🩺`, 'Body listener', ['diary', 'Next: My Cycle Diary']) + '<p style="text-align:center"><button class="btn ghost" id="again">Play again</button></p>'; boom(); q('#again').onclick = () => { delete A().store.st_dec; sv(); decoder() }; return }
    q('#sigc').innerHTML = `<span class="sigic">📡</span><p>${esc(SIG[s.i][0])}</p>`; q('#sx').innerHTML = ''; q('.sigbtns').classList.remove('hide') };
  draw();
  q('.sigbtns').onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; S().unlock(); const [t, a, w] = SIG[s.i], ok = +b.dataset.s === a; if (ok) s.right++; sv();
    q('.sigbtns').classList.add('hide'); ok ? S().chime(860) : S().tone(330, .2, 'triangle', .04);
    q('#sx').innerHTML = `<div class="fexp ${['g', 'y', 'r'][a]}"><b>${ok ? 'Spot on!' : 'Look again:'} ${SIGL[a][0]} ${SIGL[a][1]}</b><p>${esc(w)}</p><button class="btn" id="sn">Next signal</button></div>`;
    q('#sn').onclick = () => { s.i++; sv(); draw() } };
}

/* ================= Ch7: My Cycle Diary ================= */
function diary() {
  const s = st('cycleLog', () => ({}));
  let view = new Date(); view.setDate(1);
  const key = d => d.toISOString().slice(0, 10);
  const FLOW = ['', '🩸', '🩸🩸', '🩸🩸🩸'], MOODS = ['🙂', '😐', '😢', '😠', '😴'];
  let pick = null;
  const insights = () => {
    const days = Object.keys(s).filter(k => s[k].f > 0).sort(); const starts = [];
    days.forEach((d, i) => { const prev = days[i - 1]; if (!prev || (new Date(d) - new Date(prev)) / 864e5 > 2) starts.push(d) });
    if (!starts.length) return 'Tap any day to log your flow, cramps and mood. Only you can see your log.';
    const last = starts[starts.length - 1], since = Math.floor((Date.now() - new Date(last)) / 864e5);
    let t = `Last period started <b>${new Date(last).toLocaleDateString(undefined, {day: 'numeric', month: 'short'})}</b> (${since} day${since === 1 ? '' : 's'} ago).`;
    if (starts.length >= 2) { const gaps = starts.slice(1).map((d, i) => (new Date(d) - new Date(starts[i])) / 864e5); const avg = Math.round(gaps.reduce((a, b) => a + b, 0) / gaps.length);
      const nx = new Date(new Date(last).getTime() + avg * 864e5); t += ` Your cycle has been about <b>${avg} days</b>, so the next one may come around <b>${nx.toLocaleDateString(undefined, {day: 'numeric', month: 'short'})}</b>.` }
    if (since > 60) t += ' <span style="color:#d6455d"><b>It\'s been more than 2 months.</b> Like Maasi said: check with a doctor.</span>';
    const bad = Object.values(s).filter(v => v.c >= 3).length; if (bad >= 2) t += ' You\'ve logged very painful days more than once. If pain stops your day, see a doctor.';
    return t };
  const render = () => {
    const y = view.getFullYear(), m = view.getMonth(), first = (new Date(y, m, 1).getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate();
    let cells = ''; for (let i = 0; i < first; i++) cells += '<span></span>';
    for (let d = 1; d <= n; d++) { const k = key(new Date(Date.UTC(y, m, d))), v = s[k] || {}; cells += `<button data-k="${k}" class="${v.f ? 'flow f' + v.f : ''}${k === key(new Date()) ? ' today' : ''}"><b>${d}</b><i>${v.m != null ? MOODS[v.m] : ''}</i></button>` }
    app.innerHTML = frame(7, 'My Cycle Diary', 'Like Gigi\'s glittery period journal: mark your days with a little red dot. Over time you\'ll learn your own rhythm.',
    `<div class="cal"><div class="calh"><button class="ib" data-n="-1" aria-label="Previous month">‹</button><b>${view.toLocaleDateString(undefined, {month: 'long', year: 'numeric'})}</b><button class="ib" data-n="1" aria-label="Next month">›</button></div>
     <div class="calg">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(d => `<em>${d}</em>`).join('')}${cells}</div></div>
     <div class="mini" id="ins">${insights()}</div><div id="logger"></div>`);
  };
  const logger = k => { const v = s[k] || {f: 0, c: 0, m: null}; const d = new Date(k);
    q('#logger').innerHTML = `<div class="mini"><b>${d.toLocaleDateString(undefined, {weekday: 'long', day: 'numeric', month: 'short'})}</b>
      <p>Flow</p><div class="because">${['None', 'Light', 'Medium', 'Heavy'].map((t, i) => `<button data-f="${i}" aria-pressed="${v.f === i}">${t} ${FLOW[i]}</button>`).join('')}</div>
      <p>Cramps</p><div class="because">${['None', 'Mild', 'Medium', 'Bad'].map((t, i) => `<button data-c="${i}" aria-pressed="${v.c === i}">${t}</button>`).join('')}</div>
      <p>Mood</p><div class="because">${MOODS.map((t, i) => `<button data-m="${i}" aria-pressed="${v.m === i}">${t}</button>`).join('')}</div>
      <p><button class="btn" data-save="1">Save day</button> <button class="btn ghost" data-clear="1">Clear</button></p></div>`; pick = {k, v} };
  render();
  const h = e => { if (!q('.cal')) return app.removeEventListener('click', h);
    const n = e.target.closest('[data-n]'); if (n) { view.setMonth(view.getMonth() + +n.dataset.n); render(); return }
    const c = e.target.closest('.calg [data-k]'); if (c) { S().unlock(); logger(c.dataset.k); q('#logger').scrollIntoView({behavior: 'smooth', block: 'nearest'}); return }
    if (!pick) return; const b = e.target.closest('[data-f],[data-c],[data-m],[data-save],[data-clear]'); if (!b) return;
    if (b.dataset.f) pick.v.f = +b.dataset.f; if (b.dataset.c) pick.v.c = +b.dataset.c; if (b.dataset.m) pick.v.m = +b.dataset.m;
    if (b.dataset.clear) { delete s[pick.k]; sv(); pick = null; render(); return }
    if (b.dataset.save) { s[pick.k] = pick.v; sv(); S().chime(760); pick = null; if (Object.keys(s).length >= 3) done('diary'); render(); if (A().store.done.diary) q('#ins').insertAdjacentHTML('beforeend', '<p style="color:#0faaa1;font-weight:700;margin:8px 0 0">Badge earned: Cycle tracker 📅</p>'); return }
    qa('#logger [aria-pressed]').forEach(x => { const t = x.dataset; x.setAttribute('aria-pressed', (t.f != null && +t.f === pick.v.f) || (t.c != null && +t.c === pick.v.c) || (t.m != null && +t.m === pick.v.m)) }); S().tone(700, .1, 'sine', .03) };
  app.addEventListener('click', h);
}

/* ================= Ch8: Pressure Cooker ================= */
const PRESS = [['🎂 Party uncle', '“Did you fill the JEE form? AIIMS is the dream, right?”', [['Smile and stay quiet, then feel terrible all night.', 0, 'Bottling it up keeps the steam inside.'], ['“I\'m more fond of forests than formulas. I want to study environmental science.”', 1, 'Calm, kind and true, just like Gigi. Your dream is valid.'], ['Snap: “Mind your own business!”', 0, 'Rudeness adds more heat. Speak your truth politely.']]],
  ['📊 Toppers Club chat', 'Everyone is posting their marks. Yours are lower.', [['Compare all night and feel small.', 0, 'Comparison is a pressure booster.'], ['Mute the chat and compare with yesterday\'s me.', 1, 'Your only competition is who you were yesterday.'], ['Post fake marks to fit in.', 0, 'Pretending adds pressure. Real is rare.']]],
  ['😎 Friends', '“Bunk class with us, don\'t be boring!”', [['Go along so they don\'t laugh.', 0, 'Peer pressure wins when you ignore your own voice.'], ['“Not today. Let\'s hang out after school!”', 1, 'A clear no with a friendly plan B. Confident!'], ['Make up a lie and feel guilty.', 0, 'You don\'t need excuses for your choices.']]],
  ['📉 Test result', 'You failed the maths test.', [['“I\'m just not smart.”', 0, 'One test is a moment, not your whole story.'], ['“What went wrong? I\'ll make a plan and ask for help.”', 1, 'Failure is feedback. Bounce back stronger!'], ['Hide the paper from your parents.', 0, 'Hiding grows the stress. Talking shrinks it.']]],
  ['📱 Scrolling', 'Everyone online looks perfect and happy.', [['Keep scrolling and feel worse.', 0, 'Highlight reels aren\'t real life.'], ['Close the app and do something you love.', 1, 'Real joy over reel joy.'], ['Edit your photos till you look “perfect”.', 0, 'You are already enough.']]]];
function cooker() {
  const s = st('st_cook', () => ({i: 0, p: 30, good: 0}));
  app.innerHTML = frame(8, 'The Pressure Cooker', 'Life keeps adding heat: expectations, comparisons, peer pressure. Choose the response that lets the steam out safely, before the cooker whistles!',
   `<div class="cookwrap"><div class="cooker" id="ck"><div class="steam"></div><svg viewBox="0 0 160 150"><rect x="20" y="50" width="120" height="85" rx="16" fill="#b9c2cc" stroke="#7d8690" stroke-width="3"/><rect x="10" y="40" width="140" height="18" rx="8" fill="#8b949e"/><rect x="72" y="22" width="16" height="20" rx="4" fill="#4b5563"/><rect x="140" y="44" width="18" height="8" rx="4" fill="#2a2233"/>
   <circle cx="80" cy="95" r="26" fill="#fff" stroke="#7d8690" stroke-width="3"/><path d="M58 104 A24 24 0 0 1 102 104" fill="none" stroke="#e6def0" stroke-width="6"/><line id="needle" x1="80" y1="95" x2="80" y2="75" stroke="#e0463c" stroke-width="3" stroke-linecap="round"/></svg>
   <b id="gl"></b></div><div class="pcard" id="pc"></div></div><div id="ckx" aria-live="polite"></div>`);
  const gauge = () => { const a = -90 + s.p * 1.8; q('#needle').setAttribute('transform', `rotate(${a} 80 95)`); q('#gl').textContent = `Pressure ${Math.round(s.p)}%`; q('#ck').classList.toggle('hot', s.p > 70) };
  const draw = () => { gauge(); if (s.i >= PRESS.length) { done('cooker'); q('#pc').innerHTML = `<p class="big2">Steam released! 🫖</p>`; q('#ckx').innerHTML = finale(`You chose the healthy release ${s.good} of ${PRESS.length} times. Pressure is real, but so is your power to handle it.`, 'Steam master', ['mirror', 'Next: Mirror of Me']) + '<p style="text-align:center"><button class="btn ghost" id="again">Play again</button></p>'; boom(); q('#again').onclick = () => { delete A().store.st_cook; sv(); cooker() }; return }
    const [who, msg, opts] = PRESS[s.i]; s.p = Math.min(95, s.p + 22); sv(); gauge(); S().noise(.4, .03, 900);
    q('#pc').innerHTML = `<small>${s.i + 1}/${PRESS.length} · ${esc(who)}</small><p class="pq">${esc(msg)}</p>${shuffle(opts.map((o, j) => [o, j])).map(([o, j]) => `<button class="opt2" data-j="${j}">${esc(o[0])}</button>`).join('')}`; q('#ckx').innerHTML = '' };
  draw();
  q('#pc').onclick = e => { const b = e.target.closest('.opt2'); if (!b || q('#ckx').innerHTML) return; S().unlock(); const o = PRESS[s.i][2][b.dataset.j];
    if (o[1]) { s.good++; s.p = Math.max(5, s.p - 40); q('#ck').classList.remove('puff'); void q('#ck').offsetWidth; q('#ck').classList.add('puff'); S().whoosh(); setTimeout(() => S().tone(1500, .5, 'sine', .03, 0, 1800), 200) } else { s.p = Math.min(100, s.p + 5); S().tone(250, .25, 'triangle', .05) }
    sv(); gauge(); qa('.opt2').forEach(x => x.disabled = true); b.classList.add(o[1] ? 'good' : 'meh');
    q('#ckx').innerHTML = `<div class="fexp ${o[1] ? 'g' : 'y'}"><b>${o[1] ? 'Pssshhh… steam out!' : 'Hmm, still hot.'}</b><p>${esc(o[2])}</p><button class="btn" id="ckn">${s.i === PRESS.length - 1 ? 'Finish' : 'Next pressure'}</button></div>`;
    q('#ckn').onclick = () => { s.i++; sv(); draw() } };
}

/* ================= Ch8: Mirror of Me ================= */
const STR = ['Kind', 'Creative', 'Curious', 'Funny', 'Hard-working', 'Brave', 'Good listener', 'Nature lover', 'Loyal friend', 'Honest', 'Determined', 'Calm'];
function mirror() {
  const s = st('st_mir', () => ({str: [], proud: '', wiped: 0}));
  app.innerHTML = frame(8, 'Mirror of Me', 'Pressure fogs up how we see ourselves. Wipe the mirror with your finger or mouse to see what\'s really there, then fill it with your truth.',
   `<div class="mirwrap"><div class="mirror"><div class="mtext"><b>You are more than your marks.</b><span id="mstr">${s.str.map(esc).join(' · ')}</span><em id="mpr">${s.proud ? '“' + esc(s.proud) + '”' : ''}</em></div><canvas id="fog"></canvas></div>
   <div><p><b>Pick 3 strengths that are truly you</b></p><div class="because" id="strs">${STR.map(w => `<button aria-pressed="${s.str.includes(w)}">${w}</button>`).join('')}</div>
   <p><label for="proud"><b>One thing I'm proud of (not marks!)</b></label><input type="text" id="proud" maxlength="70" placeholder="I helped my little cousin learn to ride a cycle" value="${esc(s.proud)}"></p>
   <p><button class="btn pink" id="msave">Save to my mirror</button></p><div id="mfin"></div></div></div>`);
  const cv = q('#fog'), box = cv.parentElement; const fit = () => { cv.width = box.clientWidth; cv.height = box.clientHeight; const x = cv.getContext('2d');
    if (s.wiped > .5) return; const g = x.createLinearGradient(0, 0, cv.width, cv.height); g.addColorStop(0, '#dfe6ee'); g.addColorStop(1, '#c9d3de'); x.fillStyle = g; x.fillRect(0, 0, cv.width, cv.height);
    x.fillStyle = '#ffffff88'; x.font = '600 15px Poppins'; x.textAlign = 'center'; x.fillText('wipe me ✋', cv.width / 2, cv.height / 2) };
  fit();
  let down = false; const ctx = cv.getContext('2d');
  const wipe = e => { if (!down) return; const r = cv.getBoundingClientRect(); ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.arc(e.clientX - r.left, e.clientY - r.top, 26, 0, 7); ctx.fill(); ctx.globalCompositeOperation = 'source-over' };
  cv.addEventListener('pointerdown', e => { down = true; S().unlock(); cv.setPointerCapture(e.pointerId); wipe(e) }); cv.addEventListener('pointermove', wipe);
  cv.addEventListener('pointerup', () => { down = false; const d = ctx.getImageData(0, 0, cv.width, cv.height).data; let clear = 0; for (let i = 3; i < d.length; i += 64) if (d[i] === 0) clear++; s.wiped = clear / (d.length / 64); sv(); if (s.wiped > .5) { cv.style.opacity = 0; S().chime(990) } });
  if (s.wiped > .5) cv.style.opacity = 0;
  q('#strs').onclick = e => { const b = e.target.closest('button'); if (!b) return; const w = b.textContent; s.str = s.str.includes(w) ? s.str.filter(x => x !== w) : s.str.length < 3 ? [...s.str, w] : s.str; sv(); qa('#strs button').forEach(x => x.setAttribute('aria-pressed', s.str.includes(x.textContent))); q('#mstr').textContent = s.str.join(' · '); S().tone(800, .1, 'sine', .03) };
  q('#proud').oninput = e => { s.proud = e.target.value; sv(); q('#mpr').textContent = s.proud ? `“${s.proud}”` : '' };
  q('#msave').onclick = () => { if (s.str.length < 3 || !s.proud.trim()) { q('#mfin').innerHTML = '<p class="now" style="font-size:14px">Pick 3 strengths and write one proud moment first.</p>'; return }
    s.wiped = 1; cv.style.opacity = 0; done('mirror'); q('#mfin').innerHTML = '<p style="color:#0faaa1;font-weight:700">Saved to your mirror. Badge earned: Self-worth star 🌟</p>'; boom(q('.mirror')) };
}

/* ================= Ch9: My Trusted Circle ================= */
const ROLES = ['Mom', 'Dad', 'Didi / Bhaiya', 'Grandparent', 'Aunt / Uncle', 'School counselor', 'Class teacher', 'Coach'];
function circle() {
  const s = st('st_circle', () => ({people: [], code: ''}));
  const render = () => {
    const n = s.people.length;
    app.innerHTML = frame(9, 'My Trusted Circle', 'When something feels off, tell a trusted adult. Build your circle of 5, choose a family code word, and keep your safety card handy. Only you can see it.',
    `<div class="circwrap"><div class="tcircle"><div class="ring r1"></div><div class="ring r2"></div><div class="you2">YOU</div>
      ${s.people.map((p, i) => { const a = i / 5 * Math.PI * 2 - Math.PI / 2; return `<button class="tp" data-rm="${i}" style="left:${50 + 38 * Math.cos(a)}%;top:${50 + 38 * Math.sin(a)}%">${esc(p)} ×</button>` }).join('')}
      <div class="hl">☎ 1098</div></div>
     <div><p><b>Add people you trust</b> (${n}/5)</p><div class="because" id="roles">${ROLES.map(r => `<button ${s.people.includes(r) || n >= 5 ? 'disabled' : ''}>${r}</button>`).join('')}</div>
      <div class="addrow"><input type="text" id="pname" maxlength="22" placeholder="Or type a name"><button class="btn" id="padd" ${n >= 5 ? 'disabled' : ''}>Add</button></div>
      <p style="margin-top:14px"><b>Our family code word</b> <small style="color:#6c6178">A secret sentence that means “I need help”.</small></p>
      <div class="because" id="codes">${['Blue lunchbox', 'I forgot my red folder', 'Is the cat fed?'].map(c => `<button aria-pressed="${s.code === c}">${c}</button>`).join('')}</div>
      <input type="text" id="code" maxlength="40" placeholder="…or make your own" value="${esc(s.code)}"></div></div>
     <div class="safecard"><b>🛡️ My Safety Card</b><p>Trusted circle: ${s.people.length ? s.people.map(esc).join(', ') : '<i>add people above</i>'}</p><p>Code word: <b>${s.code ? esc(s.code) : '<i>choose one</i>'}</b> <small>(share it only with your circle)</small></p>
      <p>Childline: <b>1098</b> (free, 24/7) · Emergency: <b>112</b></p><p><i>Your boundaries aren't up for debate. Say No, get away, and tell.</i></p></div><div id="cfin2"></div>`);
    if (s.people.length >= 3 && s.code) { done('circle'); q('#cfin2').innerHTML = '<p style="text-align:center;color:#0faaa1;font-weight:700">Circle ready! Badge earned: Circle keeper 💜 Remember to tell your circle about your code word.</p>' }
  };
  render();
  const h = e => { if (!q('.tcircle')) return app.removeEventListener('click', h);
    const r = e.target.closest('#roles button'); if (r && s.people.length < 5) { S().unlock(); s.people.push(r.textContent); sv(); S().chime(700 + s.people.length * 60); render(); return }
    if (e.target.id === 'padd') { const v = q('#pname').value.trim(); if (v && s.people.length < 5) { s.people.push(v); sv(); S().chime(800); render() } return }
    const rm = e.target.closest('[data-rm]'); if (rm) { s.people.splice(+rm.dataset.rm, 1); sv(); render(); return }
    const c = e.target.closest('#codes button'); if (c) { s.code = c.textContent; sv(); S().chime(990); render() } };
  app.addEventListener('click', h);
  app.addEventListener('change', function hc(e) { if (!q('.tcircle')) return app.removeEventListener('change', hc); if (e.target.id === 'code') { s.code = e.target.value.trim(); sv(); render() } });
}

/* ================= Ch9: Courtroom of Courage ================= */
const COURT = [['POCSO protects only girls.', 0, 'It protects every child under 18, girl or boy. Gender doesn\'t matter.'], ['If someone says “don\'t tell anyone” after doing something wrong, that\'s a warning sign.', 1, 'Forcing secrets is a red flag. Safe adults don\'t ask kids to hide things.'],
  ['You need proof before you can tell someone.', 0, 'You don\'t need to prove anything. Just report.'], ['Online messages asking for photos can be harassment.', 1, 'Asking for photos or private chats is online harassment.'],
  ['If the person is a teacher, uncle or coach, POCSO doesn\'t apply.', 0, 'No one, not teacher, not uncle, not coach, can escape punishment if they hurt a child.'], ['Childline 1098 is free and works 24/7.', 1, 'Free, friendly, safe. Any time.'],
  ['Weird compliments or dirty jokes from an adult can count as unwanted talk.', 1, 'That\'s unwanted talk. It\'s okay to say no and tell someone.'], ['If something unsafe happens to a child, it is never the child\'s fault.', 1, 'Never. Being safe is your right.']];
function court() {
  const s = st('st_court', () => ({i: 0, right: 0}));
  app.innerHTML = frame(9, 'Courtroom of Courage', 'Court is in session! Advocate, decide each statement: TRUE or FALSE. Judge Riha will deliver the verdict.',
   `<div class="court"><div class="bench">⚖️ <b>Judge Riha</b></div><div class="claim" id="cl"></div><div class="cbtns"><button class="cb t" data-v="1">TRUE</button><button class="cb f" data-v="0">FALSE</button></div><div class="gavel" id="gv">🔨</div></div><div id="cx" aria-live="polite"></div>`);
  const draw = () => { if (s.i >= COURT.length) { done('court'); q('.court').innerHTML = `<div class="bench">⚖️ <b>The verdict</b></div><p class="big2" style="text-align:center">Every child has the right to be safe. Justice is your right.</p>`;
      q('#cx').innerHTML = finale(`You got ${s.right} of ${COURT.length} right. POCSO is your superpower. 💪`, 'Courage keeper', ['circle', 'Next: My Trusted Circle']) + '<p style="text-align:center"><button class="btn ghost" id="again">Play again</button></p>'; boom(); q('#again').onclick = () => { delete A().store.st_court; sv(); court() }; return }
    q('#cl').innerHTML = `<small>Exhibit ${s.i + 1} of ${COURT.length}</small><p>“${esc(COURT[s.i][0])}”</p>`; q('#cx').innerHTML = ''; q('.cbtns').classList.remove('hide') };
  draw();
  q('.court').onclick = e => { const b = e.target.closest('.cb'); if (!b || s.i >= COURT.length) return; S().unlock(); const [t, v, w] = COURT[s.i], ok = +b.dataset.v === v; if (ok) s.right++; sv();
    q('.cbtns').classList.add('hide'); const g = q('#gv'); g.classList.remove('bang'); void g.offsetWidth; g.classList.add('bang'); S().thump();
    q('#cx').innerHTML = `<div class="fexp ${ok ? 'g' : 'y'}"><b>${ok ? 'Objection sustained! ' : 'Overruled! '}It's ${v ? 'TRUE' : 'FALSE'}.</b><p>${esc(w)}</p><button class="btn" id="cn">Next exhibit</button></div>`;
    q('#cn').onclick = () => { s.i++; sv(); draw() } };
}

/* ================= Epilogue: Dear Future Me ================= */
function letter() {
  const s = st('st_letter', () => ({a: '', b: '', c: '', open: 180, sealed: 0, at: 0}));
  const unlock = () => s.at + s.open * 864e5;
  const render = () => {
    if (s.sealed) { const left = Math.ceil((unlock() - Date.now()) / 864e5);
      app.innerHTML = frame(10, 'Dear Future Me', 'Your letter is sealed. Future you will be so proud.',
        `<div class="env sealed"><div class="flap"></div><div class="wax">G</div><p>${left > 0 ? `Opens in <b>${left} day${left === 1 ? '' : 's'}</b>` : '<b>It\'s time! Open your letter.</b>'}</p></div>
         <p style="text-align:center"><button class="btn ghost" id="peek">${left > 0 ? 'Peek anyway' : 'Open letter'}</button> <button class="btn ghost" id="rewrite">Write a new one</button></p><div id="lt"></div>`);
      q('#peek').onclick = () => { q('#lt').innerHTML = `<div class="paper"><p>Dear Future Me,</p><p>Right now I'm proud of: ${esc(s.a)}</p><p>The biggest thing I learned: ${esc(s.b)}</p><p>My promise to myself: ${esc(s.c)}</p><p>Love, Me 💜</p></div>` };
      q('#rewrite').onclick = () => { s.sealed = 0; sv(); render() }; return }
    app.innerHTML = frame(10, 'Dear Future Me', 'Gigi wrote to you at the end of the book. Now write to the girl you\'re becoming. Seal it, and it unlocks when you choose.',
      `<div class="paper"><p>Dear Future Me,</p><label>Right now I'm proud of…<textarea id="la" rows="2" maxlength="200">${esc(s.a)}</textarea></label>
       <label>The biggest thing I learned from this book…<textarea id="lb" rows="2" maxlength="200">${esc(s.b)}</textarea></label>
       <label>My promise to myself…<textarea id="lc" rows="2" maxlength="200">${esc(s.c)}</textarea></label><p>Love, Me 💜</p></div>
       <p><b>Open it in</b></p><div class="because" id="lo">${[[30, '1 month'], [180, '6 months'], [365, '1 year']].map(([d, t]) => `<button data-d="${d}" aria-pressed="${s.open === d}">${t}</button>`).join('')}</div>
       <p><button class="btn pink" id="seal">Seal my letter 💌</button></p>`);
    ['la', 'lb', 'lc'].forEach((id, i) => q('#' + id).oninput = e => { s['abc'[i]] = e.target.value; sv() });
    q('#lo').onclick = e => { const b = e.target.closest('[data-d]'); if (!b) return; s.open = +b.dataset.d; sv(); qa('#lo button').forEach(x => x.setAttribute('aria-pressed', x === b)) };
    q('#seal').onclick = () => { if (!s.a.trim() || !s.b.trim() || !s.c.trim()) { q('#seal').insertAdjacentHTML('afterend', ' <span class="now" style="font-size:13px">Fill all three lines first.</span>'); return }
      s.sealed = 1; s.at = Date.now(); sv(); done('letter'); S().unlock(); S().thump(); render(); boom(q('.env')); q('#lt').insertAdjacentHTML('beforebegin', '<p style="text-align:center;color:#0faaa1;font-weight:700">Badge earned: Letter sealed 💌</p>') };
  };
  render();
}

/* ================= Epilogue: The Big Recap ================= */
const RECAP = [['Mind Matters', 'What breathing trick did Ms. Shruti teach Gigi?', ['4-4-4 breathing', 'Holding your breath for a minute', 'Breathing into a paper bag'], 0],
  ['Heart to Heart', 'What\'s the best way to tell a friend you\'re hurt?', ['Ignore them for two days', 'An “I feel… when…” statement', 'Post a sad story about them'], 1],
  ['Cyber Safe', 'A troll comments on your post. Gigi\'s guide says…', ['Clap back louder', 'Pause, block + report, talk to someone', 'Delete your account forever'], 1],
  ['Puberty Unplugged', 'Which gland is the “boss” that kicks off puberty?', ['Pituitary gland', 'Sweat gland', 'Thyroid gland'], 0],
  ['Red Dot Journey 1', 'Queen Ovulene is the star of which phase?', ['Menstrual phase', 'Ovulation', 'Luteal phase'], 1],
  ['Red Dot Journey 2', 'How often should you change a pad?', ['Once a day', 'Every 4–6 hours', 'Only when it leaks'], 1],
  ['Red Dot Journey 3', 'No period for 2+ months. What should you do?', ['Panic after reading reels', 'Check with a doctor', 'Ignore it'], 1],
  ['Breaking the Pressure', 'What did Gigi tell the party aunties she wants to study?', ['Medicine', 'Environmental science', 'Engineering'], 1],
  ['Smart Choices', 'What is Childline\'s number in India?', ['1098', '100', '108'], 0]];
function recap() {
  const s = st('st_recap', () => ({i: 0, right: [], name: ''}));
  const path = () => `<div class="path">${RECAP.map((r, i) => `<span class="stop${i < s.i ? (s.right[i] ? ' ok' : ' meh') : i === s.i ? ' cur' : ''}" title="${r[0]}">${i + 1}</span>`).join('<i></i>')}</div>`;
  const render = () => {
    if (s.i >= RECAP.length) { const n = s.right.filter(Boolean).length, badges = Object.keys(A().store.done).length; done('recap');
      app.innerHTML = frame(10, 'The Big Recap', 'You made it through the whole Awkward Age!', `${path()}<div class="cert"><div class="seal">★</div><small>Certificate of</small><h3>Awkward Age Glow-Up</h3><p>This certifies that</p>
        <input type="text" id="cn2" maxlength="30" placeholder="Your name" value="${esc(s.name)}" aria-label="Your name"><p>completed all 9 chapters of <i>The Awkward Age</i>, scored <b>${n}/9</b> in the Big Recap and earned <b>${badges}</b> badge${badges === 1 ? '' : 's'}.</p>
        <p class="aff">“Tie the laces properly, be brave, and walk it anyway.”</p><small>${new Date().toLocaleDateString(undefined, {day: 'numeric', month: 'long', year: 'numeric'})} · Infano.Care</small></div>
        <p style="text-align:center"><button class="btn ghost" id="again">Retake the recap</button> <button class="btn pink" data-go="home">Back to the library</button></p>`);
      q('#cn2').oninput = e => { s.name = e.target.value; sv() }; q('#again').onclick = () => { s.i = 0; s.right = []; sv(); recap() }; boom(q('.cert')); return }
    const [ch, qq, opts, a] = RECAP[s.i];
    app.innerHTML = frame(10, 'The Big Recap', 'One question from every chapter. Light up the whole path!', `${path()}<div class="rq"><small>Stop ${s.i + 1} · ${esc(ch)}</small><p class="pq">${esc(qq)}</p>${opts.map((o, j) => `<button class="opt2" data-j="${j}">${esc(o)}</button>`).join('')}</div><div id="rx"></div>`);
    q('.rq').onclick = e => { const b = e.target.closest('.opt2'); if (!b || q('#rx').innerHTML) return; S().unlock(); const ok = +b.dataset.j === a; s.right[s.i] = ok; sv();
      qa('.opt2').forEach((x, j) => { x.disabled = true; if (j === a) x.classList.add('good') }); if (!ok) b.classList.add('meh'); ok ? S().chime(700 + s.i * 50) : S().tone(330, .2, 'triangle', .04);
      q('#rx').innerHTML = `<p style="text-align:center"><button class="btn" id="rn">${s.i === RECAP.length - 1 ? 'Get my certificate 🎓' : 'Next stop'}</button></p>`; q('#rn').onclick = () => { s.i++; sv(); render() } };
  };
  render();
}

/* ---- register ---- */
ACTS.routes = Object.assign(ACTS.routes || {}, {shield, phish, passport, glowkit, cycle, crown, kit, mythjar, decoder, diary, cooker, mirror, circle, court, letter, recap});
ACTS.chapterOf = Object.assign(ACTS.chapterOf || {}, {shield: 3, phish: 3, passport: 4, glowkit: 4, cycle: 5, crown: 5, kit: 6, mythjar: 6, decoder: 7, diary: 7, cooker: 8, mirror: 8, circle: 9, court: 9, letter: 10, recap: 10});
const art = (bg, inner) => [bg, inner];
const I = (t, d, m, bg, html) => [t, d, m, bg, html];
ACTS.info = Object.assign(ACTS.info || {}, {
  shield: I('Privacy Shield Lab', 'Switch on the settings that protect Gigi\'s profile, then run the test and watch threats bounce off.', '4 min', 'linear-gradient(135deg,#e9e1f7,#d9f2f4)', '<div class="ico">🛡️</div>'),
  phish: I('Spot the Phish', 'Fake prizes, fake support, fake friends. Tap the hidden warning signs inside each message.', '4 min', 'linear-gradient(135deg,#dff1ff,#e9e1f7)', '<div class="ico">🎣</div>'),
  passport: I('Puberty Planet Passport', 'Fly to 6 planets, decide myth or fact, and collect every stamp in your passport.', '5 min', 'radial-gradient(circle at 30% 30%,#3b2d6b,#1b1538)', '<div class="ico">🪐</div>'),
  glowkit: I('My Glow-Up Kit', 'Build Gigi-approved morning and night routines, avoid the skin traps, and start a 7-day streak.', '4 min', 'linear-gradient(135deg,#fff3d6,#fde3ec)', '<div class="ico">🧴</div>'),
  cycle: I('Cycle K-Drama', 'Miss Flowna, Princess Growita, Queen Ovulene, Duchess Moodyana: put the episodes in order.', '4 min', 'linear-gradient(135deg,#fde3ec,#efe2f7)', '<div class="ico">🎬</div>'),
  crown: I('Design Your Ovulene Crown', 'The book\'s mini activity, made digital: design a crown, pick power words, own the spotlight.', '3 min', 'linear-gradient(135deg,#fff3c4,#fde3ec)', '<div class="ico">👑</div>'),
  kit: I('Pack Your Period Kit', 'Pack Gigi\'s pouch for the school trip, then survive 4 real trip moments.', '4 min', 'linear-gradient(135deg,#fde3ec,#e3f4f5)', '<div class="ico">🎒</div>'),
  mythjar: I('The Myth Jar', 'Breaking taboos: drop each statement into the MYTH or the FACT jar.', '4 min', 'linear-gradient(135deg,#efe2f7,#fff3d6)', '<div class="ico">🫙</div>'),
  decoder: I('Body Signal Decoder', 'Usually normal, track it, or see a doctor? Learn to listen to your body like Maasi.', '4 min', 'linear-gradient(135deg,#e3f4f5,#fde3ec)', '<div class="ico">📡</div>'),
  diary: I('My Cycle Diary', 'A private calendar for your little red dots: flow, cramps and mood, with gentle insights.', 'ongoing', 'linear-gradient(135deg,#fde3ec,#fff)', '<div class="ico">📅</div>'),
  cooker: I('The Pressure Cooker', 'Expectations, comparisons, peer pressure. Pick the response that lets the steam out safely.', '4 min', 'linear-gradient(135deg,#e6ebf0,#fde3ec)', '<div class="ico">🫖</div>'),
  mirror: I('Mirror of Me', 'Wipe the foggy mirror and fill it with your real strengths, not your marks.', '3 min', 'linear-gradient(135deg,#dfe6ee,#f3edf8)', '<div class="ico">🪞</div>'),
  circle: I('My Trusted Circle', 'Build your circle of 5, choose a secret family code word, and make your safety card.', '4 min', 'linear-gradient(135deg,#efe2f7,#e3f4f5)', '<div class="ico">💜</div>'),
  court: I('Courtroom of Courage', 'True or false? Know your rights under POCSO, then hear Judge Riha\'s verdict.', '4 min', 'linear-gradient(135deg,#f5ecd9,#efe2f7)', '<div class="ico">⚖️</div>'),
  letter: I('Dear Future Me', 'Write to the girl you\'re becoming. Seal it, and it unlocks when you choose.', '5 min', 'linear-gradient(135deg,#fff7ea,#fde3ec)', '<div class="ico">💌</div>'),
  recap: I('The Big Recap', 'One question from every chapter. Light up the path and earn your Glow-Up certificate.', '4 min', 'linear-gradient(135deg,#efe2f7,#fff3c4)', '<div class="ico">🎓</div>')});
ACTS.badge = Object.assign(ACTS.badge || {}, {shield: 'Shield builder', phish: 'Phish spotter', passport: 'Planet explorer', glowkit: 'Glow-up pro', cycle: 'Cycle star', crown: 'Ovulene era', kit: 'Kit ready', mythjar: 'Taboo breaker',
  decoder: 'Body listener', diary: 'Cycle tracker', cooker: 'Steam master', mirror: 'Self-worth star', circle: 'Circle keeper', court: 'Courage keeper', letter: 'Letter sealed', recap: 'Glow-up graduate'});
}
