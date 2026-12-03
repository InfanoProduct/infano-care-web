'use client';

import React, { useState } from 'react';
import { ActivityFrame, FinaleBox, type ActivityCommonProps } from './ActivitiesPart1';
import { soundEngine } from './sound';

/* ================= Ch3: Privacy Shield Lab ================= */
const SHIELD_SET: Array<[string, string, string]> = [
  ['priv', 'Private account', 'Only people you approve see your posts.'],
  ['loc', 'Hide location on posts', 'No live location, no geotags on selfies.'],
  ['school', 'No school name or uniform in photos/bio', "Strangers can't work out where to find you."],
  ['dm', 'Only friends can DM me', 'Message requests from strangers stay closed.'],
  ['pwd', 'Strong password', 'Three random words + number + symbol.'],
  ['twofa', 'Two-factor authentication', 'A second code is needed to log in.'],
  ['otp', 'I never share OTPs or passwords', 'Not even with “Instagram Support”.'],
  ['future', '“Future-self check” before posting', 'Would I be okay with this in 5 years?'],
];
const THREATS: Array<[string, string[], string]> = [
  ['A stranger DMs: “hey cutie where do u live?”', ['dm', 'loc'], "Stranger can't message you, and your posts don't reveal where you are."],
  ['A fake “prize” link tries to steal your login', ['pwd', 'twofa', 'otp'], 'Even if someone guesses your password, they still need the second code you never share.'],
  ['Someone in the comments recognises your school', ['school', 'priv'], "Strangers can't see your posts or spot your school."],
  ['A troll account screenshots your stories', ['priv'], 'Only approved followers can see your stories.'],
  ['An old post resurfaces during college admissions', ['future'], "You thought before posting, so there's nothing to regret. Your digital footprint is clean."],
];

export function ShieldActivity({ store, onUpdateStore, onDone, onGo }: ActivityCommonProps) {
  const saved = (store.st_shield as { on?: Record<string, boolean> } | undefined)?.on || {};
  const [onMap, setOnMap] = useState<Record<string, boolean>>(saved);
  const [results, setResults] = useState<Array<{ threat: string; ok: boolean; msg: string }> | null>(null);

  const pct = Math.round((SHIELD_SET.filter((x) => onMap[x[0]]).length / SHIELD_SET.length) * 100);

  const toggle = (k: string, checked: boolean) => {
    soundEngine.unlock();
    soundEngine.tone(checked ? 880 : 440, 0.12, 'sine', 0.04);
    const next = { ...onMap, [k]: checked };
    setOnMap(next);
    onUpdateStore((prev) => ({ ...prev, st_shield: { on: next, tested: 0 } }));
  };

  const runTest = () => {
    soundEngine.unlock();
    const res = THREATS.map(([t, need, why]) => {
      const ok = need.every((k) => onMap[k]);
      return {
        threat: t,
        ok,
        msg: ok
          ? `Blocked! ${why}`
          : `Got through. Turn on: ${need.filter((k) => !onMap[k]).map((k) => SHIELD_SET.find((x) => x[0] === k)?.[1]).join(', ')}.`,
      };
    });
    setResults(res);
    const blocked = res.filter((r) => r.ok).length;
    if (blocked === THREATS.length) {
      soundEngine.chime();
      onUpdateStore((prev) => ({ ...prev, done: { ...prev.done, shield: 1 } }));
      onDone('shield');
    } else {
      soundEngine.tone(260, 0.25, 'triangle', 0.05);
    }
  };

  const blockedCount = results?.filter((r) => r.ok).length ?? 0;

  return (
    <ActivityFrame
      backTo="c3-acts"
      title="Privacy Shield Lab"
      lead="Set up Gigi's profile like a cyber-smart girl. Switch on the settings that protect her, then run the test and see which threats bounce off."
      onGo={onGo}
    >
      <div className="shieldlab">
        <div className="profile">
          <div className="pava">G</div>
          <b>@gigi.draws</b>
          <span>sketches · sunsets · samosas</span>
          <svg className="shieldsvg" viewBox="0 0 100 120">
            <defs>
              <clipPath id="sc-react">
                <path d="M50 4 92 20v34c0 30-18 50-42 62C26 104 8 84 8 54V20z" />
              </clipPath>
              <linearGradient id="sg2-react" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0" stopColor="#4cb9c1" />
                <stop offset="1" stopColor="#674b9b" />
              </linearGradient>
            </defs>
            <path d="M50 4 92 20v34c0 30-18 50-42 62C26 104 8 84 8 54V20z" fill="#efe8f4" stroke="#674b9b" strokeWidth="3" />
            <rect x="0" y={120 - pct * 1.2} width="100" height="120" fill="url(#sg2-react)" clipPath="url(#sc-react)" />
            <text x="50" y="70" textAnchor="middle" fontFamily="Poppins" fontWeight="700" fontSize="22" fill="#2a2233">
              {pct}%
            </text>
          </svg>
        </div>

        <div className="toggles">
          {SHIELD_SET.map(([k, t, d]) => (
            <label key={k} className="tg">
              <input type="checkbox" checked={Boolean(onMap[k])} onChange={(e) => toggle(k, e.target.checked)} />
              <span className="sw2" />
              <span>
                <b>{t}</b>
                <small>{d}</small>
              </span>
            </label>
          ))}
        </div>
      </div>

      <p style={{ textAlign: 'center', marginTop: '14px' }}>
        <button type="button" className="btn pink" onClick={runTest}>
          Run the shield test
        </button>
      </p>

      {results && (
        <div>
          <div className="threats">
            {results.map((r, i) => (
              <div key={i} className={`threat ${r.ok ? 'ok' : 'no'}`}>
                <span className="ic">{r.ok ? '🛡️' : '⚠️'}</span>
                <div>
                  <b>{r.threat}</b>
                  <p>{r.msg}</p>
                </div>
              </div>
            ))}
          </div>
          {blockedCount === THREATS.length ? (
            <FinaleBox
              msg="All 5 threats bounced off. Gigi's profile is cyber safe! 🛡️"
              badge="Shield builder"
              next={['phish', 'Next: Spot the Phish']}
              onGo={onGo}
            />
          ) : (
            <p className="now" style={{ fontSize: '14px' }}>
              {blockedCount} of {THREATS.length} blocked. Switch on the missing settings and test again.
            </p>
          )}
        </div>
      )}
    </ActivityFrame>
  );
}

/* ================= Ch3: Spot the Phish ================= */
const PHISH_MSGS = [
  {
    from: 'PrizeZone 🎁',
    kind: 'DM',
    parts: [
      'Congrats!! U won an iPhone 15 🎁 Claim in ',
      ['10 mins', "Rushing you is a trick, so you don't stop to think."],
      ': ',
      ['bit.ly/fr33-ph0ne', 'Strange short link with odd spellings.'],
      '. ',
      ['Enter your Insta password to verify', 'No real prize ever needs your password.'],
    ],
  },
  {
    from: 'Instagram Support ✔',
    kind: 'DM',
    parts: [
      ['Instagram Support', "Real support doesn't DM you. Anyone can add a tick emoji to a name."],
      ': Your account will be ',
      ['DELETED today', 'Scary deadlines are a classic phishing move.'],
      '. ',
      ['Send us the OTP', 'Never share an OTP with anyone, ever.'],
      ' we just sent you.',
    ],
  },
  {
    from: 'cutie_rahul_15',
    kind: 'DM',
    parts: [
      'hey ur so pretty 😍 ',
      ['im 15 too', "You can't check anyone's real age online."],
      '. ',
      ['dont tell ur parents we talk ok?', 'Asking for secrets is a big red flag. Tell a trusted adult.'],
      ' ',
      ['send a pic?', "Never send photos to people you don't know in real life."],
    ],
  },
  {
    from: 'Riha 💜',
    kind: 'chat',
    parts: ['hey! did u finish the science project? 📚 call me after dinner'],
  },
  {
    from: 'School Fees Dept',
    kind: 'SMS',
    parts: [
      'Your school fee ',
      ['payment FAILED', 'Panic message. Check with your parents or the school office directly.'],
      '. Pay now: ',
      ['schoool-fees.co', 'Look closely: “schoool” has an extra o. Fake websites copy real names.'],
      ' to avoid penalty.',
    ],
  },
];

export function PhishActivity({ onUpdateStore, onDone, onGo }: ActivityCommonProps) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [foundIndices, setFoundIndices] = useState<number[]>([]);
  const [finishedMsg, setFinishedMsg] = useState<string | null>(null);

  if (idx >= PHISH_MSGS.length) {
    return (
      <ActivityFrame
        backTo="c3-acts"
        title="Spot the Phish"
        lead="Scammers hide traps inside friendly-looking messages."
        onGo={onGo}
      >
        <div className="mini fin">
          <p className="big">You found {score} warning signs! 🎣</p>
          <div className="rules">
            <b>Gigi&apos;s 4-step rule</b>
            <ol>
              <li><b>Pause</b>, don&apos;t click.</li>
              <li><b>Check</b> the sender and the link.</li>
              <li><b>Never share</b> passwords or OTPs.</li>
              <li><b>Tell</b> a trusted adult, then block and report.</li>
            </ol>
          </div>
          <p><b>Badge earned: Phish spotter.</b></p>
          <p className="flex flex-wrap justify-center gap-2">
            <button type="button" className="btn ghost" onClick={() => { setIdx(0); setScore(0); setFoundIndices([]); setFinishedMsg(null); }}>
              Play again
            </button>
            <button type="button" className="btn pink" onClick={() => onGo('c3-acts')}>
              Back to activities
            </button>
          </p>
        </div>
      </ActivityFrame>
    );
  }

  const m = PHISH_MSGS[idx];
  const traps = m.parts.map((p, j) => (Array.isArray(p) ? j : -1)).filter((j) => j >= 0);

  const completeMsg = (safeSaid: boolean) => {
    const verdict =
      traps.length === 0
        ? safeSaid
          ? '✅ Right, this one is a normal message from a friend.'
          : '✅ This one was safe: a real friend, no links, no secrets.'
        : safeSaid
        ? '⚠️ Careful! This one had traps.'
        : foundIndices.length === traps.length
        ? '🎉 You caught them all!'
        : 'Good effort. Check the traps highlighted.';
    setFinishedMsg(verdict);
    if (idx === PHISH_MSGS.length - 1) {
      onUpdateStore((prev) => ({ ...prev, done: { ...prev.done, phish: 1 } }));
      onDone('phish');
      soundEngine.chime();
    }
  };

  return (
    <ActivityFrame
      backTo="c3-acts"
      title="Spot the Phish"
      lead="Scammers hide traps inside friendly-looking messages. Tap every suspicious part you can find. If a message is safe, say so!"
      onGo={onGo}
    >
      <div className="inbox">
        <div className={`pmsg ${m.kind}`}>
          <div className="ph">
            <span className="av">{m.from[0]}</span>
            <div>
              <b>{m.from}</b>
              <small>{m.kind === 'SMS' ? 'Text message' : m.kind === 'chat' ? 'Chat' : 'Message request'}</small>
            </div>
            <span className="cnt">{idx + 1}/{PHISH_MSGS.length}</span>
          </div>
          <p className="pbody2">
            {m.parts.map((part, j) =>
              Array.isArray(part) ? (
                <span
                  key={j}
                  className={`trap${foundIndices.includes(j) ? ' hit' : finishedMsg ? ' miss' : ''}`}
                  onClick={() => {
                    if (finishedMsg || foundIndices.includes(j)) return;
                    soundEngine.unlock();
                    soundEngine.tone(880 + foundIndices.length * 120, 0.15, 'sine', 0.04);
                    setFoundIndices([...foundIndices, j]);
                    setScore((s) => s + 1);
                  }}
                >
                  {part[0]}
                </span>
              ) : (
                <span
                  key={j}
                  className="safe"
                  onClick={() => soundEngine.tone(300, 0.12, 'triangle', 0.03)}
                >
                  {part}
                </span>
              )
            )}
          </p>
        </div>

        <div className="prow">
          {!finishedMsg ? (
            <>
              <span>{traps.length ? `${foundIndices.length} of ${traps.length} found` : 'Any traps here?'}</span>
              <button type="button" className="btn ghost" onClick={() => completeMsg(true)}>
                Looks safe
              </button>
              <button type="button" className="btn" onClick={() => completeMsg(false)}>
                Done
              </button>
            </>
          ) : (
            <button
              type="button"
              className="btn"
              onClick={() => {
                setIdx(idx + 1);
                setFoundIndices([]);
                setFinishedMsg(null);
              }}
            >
              {idx === PHISH_MSGS.length - 1 ? 'See my result' : 'Next message'}
            </button>
          )}
        </div>
      </div>

      {finishedMsg && <div className="tip v">{finishedMsg}</div>}
      {foundIndices.map((j) => {
        const part = m.parts[j];
        if (!Array.isArray(part)) return null;
        return (
          <div key={j} className="tip">
            🚩 <b>{part[0]}:</b> {part[1]}
          </div>
        );
      })}
    </ActivityFrame>
  );
}

/* ================= Ch4: Puberty Planet Passport ================= */
const PLANETS: Array<[string, string, string, Array<[string, 0 | 1, string]>]> = [
  ['hq', 'Hormone HQ', '#c9b3ef', [['Puberty starts when the pituitary gland (the boss!) sends hormone messages.', 1, "The pituitary gland is the “boss” that tells your body it's time to grow up."], ['Hormones only affect your mood.', 0, 'Hormones are messengers for growth, skin, sweat, periods and moods too.']]],
  ['buds', 'Breast Bud Bay', '#f4a6bd', [['One side growing faster than the other is totally fine.', 1, 'Very common! They usually even out over time.'], ['There is one “right” breast size.', 0, 'Every size is normal. Bodies grow at their own pace.']]],
  ['sweat', 'Sweat Squad', '#7fcfd3', [['Body odour means you are dirty.', 0, 'Not dirty, just growing! Sweat glands get busier during puberty.'], ['Bathing daily and cotton clothes help with sweat.', 1, 'Also use deodorant and change socks and innerwear daily.']]],
  ['skin', 'Skin Drama Zone', '#f6c330', [['Popping pimples makes them go away faster.', 0, 'Popping can make them worse and leave scars. Hands off!'], ['Even oily skin needs a light moisturiser.', 1, 'Dry skin makes more oil, which means more pimples.']]],
  ['grow', 'Growth Spurt Station', '#8fd3a8', [['Growing pains in the legs can happen during a growth spurt.', 1, 'Stretching, rest and a warm bath can help.'], ['Everyone grows at the same age.', 0, 'Some start early, some late. All on time for their body.']]],
  ['mood', 'Mood Swing Museum', '#e0a2d6', [['Mood swings mean something is wrong with you.', 0, "They're a normal part of hormone changes. Feel it, don't fight it."], ['Sleep and food can affect your mood.', 1, 'Less sleep means more mood swings. Balance helps!']]],
];

export function PassportActivity({ store, onUpdateStore, onDone, onGo }: ActivityCommonProps) {
  const saved = (store.st_pass as { stamps?: Record<string, number> } | undefined)?.stamps || {};
  const [stamps, setStamps] = useState<Record<string, number>>(saved);
  const [activePlanet, setActivePlanet] = useState<(typeof PLANETS)[number] | null>(null);
  const [cardAnswers, setCardAnswers] = useState<Record<number, number>>({});

  const allStamped = PLANETS.every((p) => stamps[p[0]]);

  const answerCard = (qIdx: number, pick: 0 | 1) => {
    if (!activePlanet || cardAnswers[qIdx] !== undefined) return;
    soundEngine.unlock();
    const ok = pick === activePlanet[3][qIdx][1];
    if (ok) soundEngine.chime(880);
    else soundEngine.tone(400, 0.2, 'sine', 0.03);
    const nextAns = { ...cardAnswers, [qIdx]: pick };
    setCardAnswers(nextAns);
    if (Object.keys(nextAns).length === activePlanet[3].length) {
      const nextStamps = { ...stamps, [activePlanet[0]]: 1 };
      setStamps(nextStamps);
      const isComplete = PLANETS.every((p) => nextStamps[p[0]]);
      onUpdateStore((prev) => ({
        ...prev,
        st_pass: { stamps: nextStamps },
        done: isComplete ? { ...prev.done, passport: 1 } : prev.done,
      }));
      if (isComplete) onDone('passport');
      setTimeout(() => {
        setActivePlanet(null);
        setCardAnswers({});
        soundEngine.chime(660);
      }, 1100);
    }
  };

  return (
    <ActivityFrame
      backTo="c4-acts"
      title="Puberty Planet Passport"
      lead="Gigi's dream took her across Puberty Planet. Visit every station, decide Myth or Fact for each card, and collect all 6 stamps."
      onGo={onGo}
    >
      <div className="space">
        {PLANETS.map(([k, t, c], i) => (
          <button
            key={k}
            type="button"
            className={`planet${stamps[k] ? ' stamped' : ''}`}
            style={{ '--c': c, left: `${[8, 38, 70, 14, 46, 76][i]}%`, top: `${[10, 4, 14, 56, 50, 58][i]}%` } as React.CSSProperties}
            onClick={() => {
              setActivePlanet(PLANETS[i]);
              setCardAnswers({});
            }}
          >
            <i />
            <span>{t}</span>
          </button>
        ))}
        <div className="rocket">🚀</div>
      </div>

      <div className="pp">
        <b>My passport</b>
        <div className="stamps">
          {PLANETS.map(([k, t, c]) => (
            <span key={k} className={`stamp2${stamps[k] ? ' on' : ''}`} style={{ '--c': c } as React.CSSProperties}>
              {t.split(' ')[0]}
            </span>
          ))}
        </div>
      </div>

      {allStamped && (
        <FinaleBox
          msg="Passport complete! You're a certified Puberty Planet explorer. 🌍"
          badge="Planet explorer"
          next={['glowkit', 'Next: My Glow-Up Kit']}
          onGo={onGo}
        />
      )}

      {activePlanet && (
        <div className="sheet" onClick={(e) => { if (e.target === e.currentTarget) setActivePlanet(null); }}>
          <div className="card" role="dialog" aria-modal="true">
            <button type="button" className="x" aria-label="Close" onClick={() => setActivePlanet(null)}>
              ×
            </button>
            <h3 className="th" style={{ marginTop: 0, color: activePlanet[2] }}>
              {activePlanet[1]}
            </h3>
            <p style={{ margin: '0 0 10px', color: '#5a5163' }}>Myth or fact? Decide, then see the answer.</p>
            {activePlanet[3].map(([t, f, w], i) => {
              const picked = cardAnswers[i];
              const doneCard = picked !== undefined;
              const ok = picked === f;
              return (
                <div key={i} className={`mf${doneCard ? ` done ${ok ? 'good' : 'meh'}` : ''}`}>
                  <p className="st">{t}</p>
                  <div className="mfb">
                    <button type="button" onClick={() => answerCard(i, 0)}>Myth</button>
                    <button type="button" onClick={() => answerCard(i, 1)}>Fact</button>
                  </div>
                  {doneCard && (
                    <div className="ans">
                      <b>{f ? 'FACT' : 'MYTH'}</b> {ok ? '✓' : ''} {w}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </ActivityFrame>
  );
}

/* ================= Ch4: My Glow-Up Kit ================= */
const KIT4: Array<[string, string, string, 'am' | 'pm' | 'both' | 'no', string]> = [
  ['wash', '🧼', 'Mild face wash', 'both', "Twice a day, gently. No scrubbing like you're washing bhindi!"],
  ['moist', '🧴', 'Light moisturiser', 'both', 'Even oily skin needs it.'],
  ['spf', '🧢', 'Teen-safe sunscreen (SPF)', 'am', 'Sun makes pimples redder and darker.'],
  ['deo', '🌸', 'Deodorant', 'am', 'Sweat Squad approved.'],
  ['cotton', '👕', 'Cotton clothes', 'am', 'Lets skin breathe.'],
  ['water', '💧', 'Water bottle', 'both', 'Hydrate + glow.'],
  ['fruit', '🍎', 'Fruits & veggies', 'both', 'Skin and mood both thank you.'],
  ['sleep', '😴', '8+ hours of sleep', 'pm', 'Less sleep = more mood swings.'],
  ['journal', '📓', 'Mood journal', 'pm', 'Your secret bestie. No judgement.'],
  ['pop', '🫣', 'Popping pimples', 'no', 'Makes them worse and leaves scars.'],
  ['masks', '🎭', '5 face masks in one week', 'no', 'Overdoing it irritates skin. Skincare is self-care, not punishment.'],
  ['scrub', '🪥', 'Harsh scrubbing', 'no', 'Be gentle. Your skin is growing too.'],
];

export function GlowKitActivity({ store, onUpdateStore, onDone, onGo }: ActivityCommonProps) {
  const saved = store.st_glow || { am: [], pm: [], days: [] };
  const am = (saved.am as string[]) || [];
  const pm = (saved.pm as string[]) || [];
  const days = ((saved as { days?: boolean[] }).days) || [];
  const [sel, setSel] = useState<string | null>(null);
  const [tip, setTip] = useState('');

  const persist = (nextAm: string[], nextPm: string[], nextDays: boolean[]) => {
    const complete = nextAm.length >= 3 && nextPm.length >= 3 && nextDays.filter(Boolean).length >= 1;
    onUpdateStore((prev) => ({
      ...prev,
      st_glow: { am: nextAm, pm: nextPm, days: nextDays },
      done: complete ? { ...prev.done, glowkit: 1 } : prev.done,
    }));
    if (complete) onDone('glowkit');
  };

  const addToSlot = (slot: 'am' | 'pm') => {
    if (!sel) return;
    const item = KIT4.find((x) => x[0] === sel);
    if (!item) return;
    if (item[3] === 'no') {
      setTip(`Skip it! ${item[4]}`);
      soundEngine.tone(300, 0.2, 'triangle', 0.04);
      setSel(null);
      return;
    }
    if (item[3] !== 'both' && item[3] !== slot) {
      setTip(`Better at ${item[3] === 'am' ? 'morning' : 'night'}: ${item[4]}`);
      soundEngine.tone(500, 0.15, 'sine', 0.03);
      return;
    }
    const nextAm = slot === 'am' && !am.includes(sel) ? [...am, sel] : am;
    const nextPm = slot === 'pm' && !pm.includes(sel) ? [...pm, sel] : pm;
    persist(nextAm, nextPm, days);
    soundEngine.chime(700 + (slot === 'am' ? nextAm.length : nextPm.length) * 40);
    setTip(`Nice! ${item[4]}`);
    setSel(null);
  };

  const complete = am.length >= 3 && pm.length >= 3 && days.filter(Boolean).length >= 1;

  return (
    <ActivityFrame
      backTo="c4-acts"
      title="My Glow-Up Kit"
      lead="Build Gigi-approved morning and night routines. Tap an item, then tap ☀️ Morning or 🌙 Night. Watch out for the traps!"
      onGo={onGo}
    >
      <div className="kitgrid">
        {KIT4.map(([k, e, t]) => (
          <button
            key={k}
            type="button"
            className={`kitem${am.includes(k) || pm.includes(k) ? ' used' : ''}${sel === k ? ' sel' : ''}`}
            onClick={() => {
              soundEngine.unlock();
              setSel(k);
              setTip(`Add “${t}” to Morning or Night.`);
            }}
          >
            <span>{e}</span>
            {t}
          </button>
        ))}
      </div>

      <div className="rout">
        <div className="rcol" onClick={() => addToSlot('am')}>
          <h4>☀️ Morning</h4>
          <div>
            {am.length
              ? am.map((k) => {
                  const it = KIT4.find((x) => x[0] === k);
                  return (
                    <button
                      key={k}
                      type="button"
                      className="rchip"
                      onClick={(e) => {
                        e.stopPropagation();
                        persist(am.filter((x) => x !== k), pm, days);
                      }}
                    >
                      {it?.[1]} {it?.[2]} ×
                    </button>
                  );
                })
              : <i>Tap an item, then here</i>}
          </div>
        </div>
        <div className="rcol" onClick={() => addToSlot('pm')}>
          <h4>🌙 Night</h4>
          <div>
            {pm.length
              ? pm.map((k) => {
                  const it = KIT4.find((x) => x[0] === k);
                  return (
                    <button
                      key={k}
                      type="button"
                      className="rchip"
                      onClick={(e) => {
                        e.stopPropagation();
                        persist(am, pm.filter((x) => x !== k), days);
                      }}
                    >
                      {it?.[1]} {it?.[2]} ×
                    </button>
                  );
                })
              : <i>Tap an item, then here</i>}
          </div>
        </div>
      </div>

      <div className="now" style={{ fontSize: '14px', minHeight: '1.4em' }}>
        {tip}
      </div>

      <div className="mini">
        <b>7-day glow streak</b>{' '}
        <span style={{ color: '#6c6178', fontSize: '13px' }}>Tap a day when you followed your routine.</span>
        <div className="streak">
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
            <button
              key={i}
              type="button"
              aria-pressed={Boolean(days[i])}
              onClick={() => {
                const nextDays = days.slice();
                nextDays[i] = !nextDays[i];
                soundEngine.tone(880, 0.12, 'sine', 0.04);
                persist(am, pm, nextDays);
              }}
            >
              {d}
            </button>
          ))}
        </div>
        {complete && (
          <p style={{ color: '#0faaa1', fontWeight: 700, margin: '10px 0 0' }}>
            Routine ready! Badge earned: Glow-up pro ✨
          </p>
        )}
      </div>
    </ActivityFrame>
  );
}

/* ================= Ch5: Cycle K-Drama ================= */
const EPIS = [
  ['Miss Flowna', 'Episode 1 · The Letting Go Episode', 'Menstrual phase · about days 1–5', '#e0463c', 'The uterus clears out its old lining. Cramps, low energy and bloating can happen. Rest, a hot water bottle and comfy clothes help.'],
  ['Princess Growita', 'Episode 2 · Fresh Start', 'Follicular phase · about days 6–13', '#8fd3a8', 'A new egg grows and energy comes back. Great time to start something new, move your body and hydrate.'],
  ['Queen Ovulene', 'Episode 3 · Main Character Entry', 'Ovulation · around day 14', '#f6c330', 'The egg is released. Hormones peak: confidence, glow and clear thinking. Plan that presentation!'],
  ['Duchess Moodyana', 'Episode 4 · The Waiting Game', 'Luteal phase · about days 15–28', '#9a7fd1', 'Hormones drop if there is no pregnancy. Cravings, bloating, tears (PMS) can show up. Be extra kind to yourself.'],
] as const;

export function CycleActivity({ store, onUpdateStore, onDone, onGo }: ActivityCommonProps) {
  const saved = (store.st_cyc as { slots?: Array<number | null> } | undefined)?.slots || [null, null, null, null];
  const [slots, setSlots] = useState<Array<number | null>>(saved);
  const [selActor, setSelActor] = useState<number | null>(null);
  const [infoMsg, setInfoMsg] = useState('');

  const allPlaced = slots.every((a, i) => a === i);

  const placeOnEpisode = (epIdx: number) => {
    if (selActor === null) return;
    soundEngine.unlock();
    if (epIdx === selActor) {
      const next = slots.slice();
      next[epIdx] = selActor;
      setSlots(next);
      setSelActor(null);
      setInfoMsg(`Yes! ${EPIS[epIdx][0]} stars in ${EPIS[epIdx][1]}.`);
      soundEngine.chime(600 + epIdx * 120);
      const doneAll = next.every((a, i) => a === i);
      onUpdateStore((prev) => ({
        ...prev,
        st_cyc: { slots: next },
        done: doneAll ? { ...prev.done, cycle: 1 } : prev.done,
      }));
      if (doneAll) onDone('cycle');
    } else {
      soundEngine.tone(330, 0.2, 'triangle', 0.04);
      setInfoMsg(
        `Not quite. Hint: ${EPIS[selActor][0]} ${
          ['clears out the old lining, so she opens the season', 'arrives right after the clean-up', 'is the big entry in the middle', 'comes last, with all the feels'][selActor]
        }.`
      );
    }
  };

  return (
    <ActivityFrame
      backTo="c5-acts"
      title="Cycle K-Drama"
      lead="Tale of the Uterus: Blood, Mood & Chocolate. Put the four lead actors in the right episode order around the cycle wheel."
      onGo={onGo}
    >
      <div className="cycwrap">
        <svg className="wheel" viewBox="0 0 300 300">
          <circle cx="150" cy="150" r="118" fill="none" stroke="#efe8f4" strokeWidth="40" />
          {EPIS.map((_, i) => {
            const a0 = ((i * 90 - 90) * Math.PI) / 180;
            const a1 = (((i + 1) * 90 - 90) * Math.PI) / 180;
            const r = 118;
            const placed = slots[i];
            return (
              <path
                key={i}
                className={`seg${placed != null ? ' on' : ''}`}
                d={`M${150 + r * Math.cos(a0)} ${150 + r * Math.sin(a0)} A${r} ${r} 0 0 1 ${150 + r * Math.cos(a1)} ${150 + r * Math.sin(a1)}`}
                stroke={placed != null ? EPIS[placed][3] : '#e6def0'}
                strokeWidth="40"
                fill="none"
                onClick={() => placeOnEpisode(i)}
              />
            );
          })}
          {[0, 1, 2, 3].map((i) => {
            const a = ((i * 90 - 45) * Math.PI) / 180;
            return (
              <text key={i} x={150 + 118 * Math.cos(a)} y={150 + 118 * Math.sin(a) + 5} textAnchor="middle" className="wl">
                Ep {i + 1}
              </text>
            );
          })}
          <text x="150" y="146" textAnchor="middle" fontFamily="Poppins" fontWeight="700" fontSize="15" fill="#674b9b">
            My cycle
          </text>
          <text x="150" y="166" textAnchor="middle" fontSize="11" fill="#6c6178">
            Day 1 starts at the top
          </text>
        </svg>

        <div className="cast">
          {[2, 0, 3, 1].map((i) => (
            <button
              key={i}
              type="button"
              className={`actor${slots.includes(i) ? ' placed' : ''}${selActor === i ? ' sel' : ''}`}
              style={{ '--c': EPIS[i][3] } as React.CSSProperties}
              onClick={() => {
                if (slots.includes(i)) return;
                setSelActor(i);
                setInfoMsg(`Where does ${EPIS[i][0]} appear? Tap an episode on the wheel.`);
              }}
            >
              <b>{EPIS[i][0]}</b>
            </button>
          ))}
        </div>
      </div>

      {infoMsg && <p className="now" style={{ fontSize: '14px' }}>{infoMsg}</p>}
      <div className="eps">
        {slots.map((a, idx) =>
          a != null ? (
            <div key={idx} className="epc" style={{ '--c': EPIS[a][3] } as React.CSSProperties}>
              <b>{EPIS[a][0]}</b>
              <span>{EPIS[a][1]} · {EPIS[a][2]}</span>
              <p>{EPIS[a][4]}</p>
            </div>
          ) : null
        )}
      </div>
      {allPlaced && (
        <FinaleBox
          msg="Season complete! Every body's cycle length is different, and tracking it helps you know yours. 🎬"
          badge="Cycle star"
          next={['crown', 'Next: Design your Ovulene Crown']}
          onGo={onGo}
        />
      )}
    </ActivityFrame>
  );
}

/* ================= Ch5: Design Your Ovulene Crown ================= */
const POWER_WORDS = ['Confident', 'Energetic', 'Smart', 'Glowing', 'Kind', 'Brave', 'Creative', 'Funny', 'Strong'];
const GEMS = ['#f6c330', '#e41e66', '#4cb9c1', '#9a7fd1', '#4caf6a', '#ff8a3d'];

export function CrownActivity({ store, onUpdateStore, onDone, onGo }: ActivityCommonProps) {
  const saved = store.st_crown as { shape?: number; gem?: number; words?: string[]; win?: string } | undefined;
  const [shape, setShape] = useState(saved?.shape ?? 0);
  const [gem, setGem] = useState(saved?.gem ?? 0);
  const [words, setWords] = useState<string[]>(saved?.words ?? ['Confident']);
  const [win, setWin] = useState(saved?.win ?? '');
  const [crowned, setCrowned] = useState(Boolean(store.done?.crown));

  const persist = (sh: number, gm: number, wd: string[], wn: string, markDone = false) => {
    onUpdateStore((prev) => ({
      ...prev,
      st_crown: { shape: sh, gem: gm, words: wd, win: wn },
      done: markDone ? { ...prev.done, crown: 1 } : prev.done,
    }));
    if (markDone) onDone('crown');
  };

  const shapes = [
    'M20 90 L30 30 L60 65 L90 15 L120 65 L150 30 L160 90 Z',
    'M20 90 Q40 20 60 70 Q90 0 120 70 Q140 20 160 90 Z',
    'M20 90 L25 45 L55 60 L70 25 L90 55 L110 25 L125 60 L155 45 L160 90 Z',
  ];
  const gemsAt = [[30, 30], [90, 15], [150, 30], [60, 65], [120, 65]];

  return (
    <ActivityFrame
      backTo="c5-acts"
      title="Design Your Ovulene Crown"
      lead="Queen Ovulene is the queen of confidence. Design your own crown, pick your power words, and write one thing you did amazingly well."
      onGo={onGo}
    >
      <div className="crownwrap">
        <div className="crownview">
          <svg viewBox="0 0 180 110" className="crownsvg">
            <defs>
              <linearGradient id="cg-react" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="#ffe58a" />
                <stop offset="1" stopColor="#e5a91e" />
              </linearGradient>
            </defs>
            <path d={shapes[shape]} fill="url(#cg-react)" stroke="#c48a10" strokeWidth="2" />
            <rect x="18" y="86" width="144" height="16" rx="6" fill="#e5a91e" />
            {gemsAt.map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="7" fill={GEMS[(gem + i) % GEMS.length]} stroke="#fff" strokeWidth="2" />
            ))}
            <text x="90" y="98" textAnchor="middle" fontFamily="Poppins" fontWeight="700" fontSize="9" fill="#7a5200">
              {words.join(' · ').slice(0, 40)}
            </text>
          </svg>
        </div>

        <div>
          <p><b>Crown shape</b></p>
          <div className="because">
            {['Spikes', 'Waves', 'Royal'].map((t, i) => (
              <button
                key={t}
                type="button"
                aria-pressed={shape === i}
                onClick={() => { setShape(i); persist(i, gem, words, win); }}
              >
                {t}
              </button>
            ))}
          </div>
          <p><b>Gem colours</b></p>
          <div className="gems">
            {GEMS.map((g, i) => (
              <button
                key={g}
                type="button"
                style={{ background: g }}
                aria-pressed={gem === i}
                aria-label={`Gem colour ${i + 1}`}
                onClick={() => { setGem(i); persist(shape, i, words, win); }}
              />
            ))}
          </div>
          <p><b>Power words</b> <small style={{ color: '#6c6178' }}>(up to 4)</small></p>
          <div className="because">
            {POWER_WORDS.map((w) => (
              <button
                key={w}
                type="button"
                aria-pressed={words.includes(w)}
                onClick={() => {
                  const next = words.includes(w)
                    ? words.filter((x) => x !== w)
                    : words.length < 4
                    ? [...words, w]
                    : words;
                  setWords(next);
                  persist(shape, gem, next, win);
                }}
              >
                {w}
              </button>
            ))}
          </div>
          <p>
            <b>One thing I did amazingly well</b>
            <input
              type="text"
              maxLength={70}
              placeholder="I nailed my science quiz and helped my friend"
              value={win}
              onChange={(e) => { setWin(e.target.value); persist(shape, gem, words, e.target.value); }}
            />
          </p>
        </div>
      </div>

      <div className="mini">
        <p className="aff">
          “I shine with confidence. I own the spotlight. I use my energy for good, and my thoughts are clear. My body is amazing. My mind is strong. I am in my Ovulene Era. Slay Mode On!”
        </p>
        {win && <p style={{ textAlign: 'center', fontWeight: 700, color: '#674b9b' }}>👑 {win}</p>}
        <p style={{ textAlign: 'center' }}>
          <button
            type="button"
            className="btn pink"
            onClick={() => {
              soundEngine.unlock();
              soundEngine.chime();
              setCrowned(true);
              persist(shape, gem, words, win, true);
            }}
          >
            Crown me!
          </button>
        </p>
        {crowned && (
          <p style={{ textAlign: 'center', color: '#0faaa1', fontWeight: 700 }}>
            Badge earned: Ovulene era 👑
          </p>
        )}
      </div>
    </ActivityFrame>
  );
}

/* ================= Ch6: Pack Your Period Kit ================= */
const BAG_ITEMS: Array<[string, string, string, 0 | 1, string]> = [
  ['pads', '🩹', '2 sanitary pads', 1, 'Always carry 2, not 1. One extra, ek saviour!'],
  ['undies', '🩲', 'Spare underwear', 1, 'Breathable cotton is best.'],
  ['zip', '🛍️', 'Ziplock bag', 1, "For wrapping a used pad when there's no proper bin."],
  ['tissue', '🧻', 'Tissues / toilet paper', 1, 'Wrap it right, bin it tight.'],
  ['sani', '🧴', 'Hand sanitiser', 1, 'Clean hands before and after changing.'],
  ['bottle', '💧', 'Water bottle', 1, 'Stay hydrated, feel better.'],
  ['choc', '🍫', 'Dark chocolate', 1, 'For comfort and to lift your mood.'],
  ['onepad', '1️⃣', 'Just 1 pad', 0, "One pad isn't enough for a long day. Pack two!"],
  ['jeans', '👖', 'Tight jeans', 0, 'Comfy undies + track pants. No jeans, please!'],
  ['perfume', '🌺', 'Strong perfume “down there”', 0, 'Plain lukewarm water is enough. No harsh products.'],
];
const TRIP_EVENTS: Array<[string, string[], string]> = [
  ["It's been 5 hours on the bus. Time to change!", ['pads', 'sani'], 'Change every 4–6 hours. 8+ hours can lead to rashes and infection.'],
  ['The washroom has no covered bin.', ['zip', 'tissue'], 'Roll it, wrap it, ziplock it, and bin it later. Never flush a pad!'],
  ['Cramps and a low mood kick in.', ['choc', 'bottle'], 'Comfort and water help. Tell a teacher if the pain is bad.'],
  ['A small leak on the way back.', ['undies'], 'No panic: a spare pair saves the day.'],
];

export function KitActivity({ store, onUpdateStore, onDone, onGo }: ActivityCommonProps) {
  const saved = ((store.st_kit as { inbag?: string[] } | undefined)?.inbag) || [];
  const [inbag, setInbag] = useState<string[]>(saved);
  const [tip, setTip] = useState('');
  const [tripRes, setTripRes] = useState<Array<{ sit: string; have: boolean; msg: string }> | null>(null);

  const essCount = BAG_ITEMS.filter((b) => b[3]).length;
  const gotCount = inbag.filter((k) => BAG_ITEMS.find((b) => b[0] === k)?.[3]).length;

  const toggleItem = (item: (typeof BAG_ITEMS)[number]) => {
    soundEngine.unlock();
    const [k, , , isEss, msg] = item;
    if (inbag.includes(k)) {
      const next = inbag.filter((x) => x !== k);
      setInbag(next);
      setTip('Unpacked.');
      onUpdateStore((prev) => ({ ...prev, st_kit: { inbag: next } }));
      return;
    }
    if (!isEss) {
      setTip(`Leave it out: ${msg}`);
      soundEngine.tone(300, 0.2, 'triangle', 0.04);
      return;
    }
    const next = [...inbag, k];
    setInbag(next);
    setTip(`Packed! ${msg}`);
    soundEngine.chime(600 + next.length * 50);
    onUpdateStore((prev) => ({ ...prev, st_kit: { inbag: next } }));
  };

  const startTrip = () => {
    soundEngine.unlock();
    const res = TRIP_EVENTS.map(([sit, need, t]) => {
      const have = need.every((k) => inbag.includes(k));
      const missing = need.filter((k) => !inbag.includes(k)).map((k) => BAG_ITEMS.find((b) => b[0] === k)?.[2]).join(', ');
      return {
        sit,
        have,
        msg: have ? `Sorted! ${t}` : `Oops, missing: ${missing}. ${t}`,
      };
    });
    setTripRes(res);
    if (res.every((r) => r.have)) {
      soundEngine.chime();
      onUpdateStore((prev) => ({ ...prev, done: { ...prev.done, kit: 1 } }));
      onDone('kit');
    }
  };

  return (
    <ActivityFrame
      backTo="c6-acts"
      title="Pack Your Period Kit"
      lead="School trip tomorrow! Help Gigi pack her pouch so the trip doesn't end like last time. Tap items to pack or unpack them."
      onGo={onGo}
    >
      <div className="bagwrap">
        <div className="shelf">
          {BAG_ITEMS.map((item) => (
            <button
              key={item[0]}
              type="button"
              className={`kitem${inbag.includes(item[0]) ? ' used' : ''}`}
              onClick={() => toggleItem(item)}
            >
              <span>{item[1]}</span>
              {item[2]}
            </button>
          ))}
        </div>
        <div className="pouch">
          <div className="zip" />
          <b>Gigi&apos;s pouch</b>
          <div className="inb">
            {inbag.length ? inbag.map((k) => <span key={k}>{BAG_ITEMS.find((b) => b[0] === k)?.[1]}</span>) : <i>empty</i>}
          </div>
          <div className="meter2">
            <i style={{ width: `${(gotCount / essCount) * 100}%` }} />
          </div>
          <small>{gotCount}/{essCount} essentials</small>
        </div>
      </div>

      <div className="now" style={{ fontSize: '14px', minHeight: '1.4em' }}>
        {tip}
      </div>

      <p style={{ textAlign: 'center' }}>
        <button type="button" className="btn pink" disabled={gotCount < 5} onClick={startTrip}>
          Start the trip 🚌
        </button>
      </p>

      {tripRes && (
        <div>
          {tripRes.map((r, i) => (
            <div key={i} className={`threat ${r.have ? 'ok' : 'no'}`}>
              <span className="ic">{r.have ? '✅' : '😬'}</span>
              <div>
                <b>{r.sit}</b>
                <p>{r.msg}</p>
              </div>
            </div>
          ))}
          {tripRes.every((r) => r.have) && (
            <>
              <div className="mini">
                <b>Gigi&apos;s Clean Disposal Guide</b>
                <ol className="steps2">
                  <li>Peel the used pad off gently.</li>
                  <li>Roll it tightly like a burrito (blood side inside!).</li>
                  <li>Wrap it in toilet paper or the original wrapper.</li>
                  <li>Put it in a covered bin for sanitary waste. Never flush it!</li>
                </ol>
              </div>
              <FinaleBox
                msg="Trip sorted! Wrap it right, bin it tight. 🎒"
                badge="Kit ready"
                next={['mythjar', 'Next: The Myth Jar']}
                onGo={onGo}
              />
            </>
          )}
        </div>
      )}
    </ActivityFrame>
  );
}

/* ================= Ch6: The Myth Jar ================= */
const MYTH_JAR_CARDS: Array<[string, 0 | 1, string]> = [
  ['Period blood is dirty.', 0, "It's just old lining your body doesn't need. Your body saying “next cycle, please!”"],
  ['Change your pad every 4–6 hours.', 1, "That's the safe window. Longer can cause rashes and infections."],
  ['Periods are a sickness.', 0, "They're a sign your body is working smartly."],
  ['Girls shouldn’t talk about periods.', 0, 'The “keep quiet, hush” habit is why so many never learn. Talk and teach!'],
  ['Never flush a used pad.', 1, 'It blocks pipes and harms the environment.'],
  ['Wash with plain lukewarm water; no harsh soap.', 1, 'Simple is best for your private area.'],
  ["It's okay to reuse a disposable pad.", 0, 'Never reuse a disposable pad.'],
  ['Not knowing is okay. Not asking is not.', 1, "Dr. Bloom's golden rule. Ask your questions!"],
  ["Periods make you impure, so you can't go to some places.", 0, "Periods don't make anyone impure. It's a natural body process."],
  ['A menstrual cup is one option some girls choose.', 1, 'Choose what suits you best: pads, cups and more.'],
  ["You can't go on a school trip during your period.", 0, 'With a packed kit, you can do anything, trips included!'],
  ['Breathable cotton underwear is a good choice.', 1, 'Helps keep things dry and comfy.'],
];

export function MythJarActivity({ onUpdateStore, onDone, onGo }: ActivityCommonProps) {
  const [idx, setIdx] = useState(0);
  const [mythCount, setMythCount] = useState(0);
  const [factCount, setFactCount] = useState(0);
  const [rightCount, setRightCount] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; isFact: boolean; why: string } | null>(null);

  const pickJar = (pick: 0 | 1) => {
    if (idx >= MYTH_JAR_CARDS.length || feedback) return;
    soundEngine.unlock();
    const [, f, w] = MYTH_JAR_CARDS[idx];
    const ok = pick === f;
    if (pick === 1) setFactCount((c) => c + 1);
    else setMythCount((c) => c + 1);
    if (ok) {
      setRightCount((r) => r + 1);
      soundEngine.chime(820);
    } else {
      soundEngine.tone(330, 0.2, 'triangle', 0.04);
    }
    setFeedback({ ok, isFact: Boolean(f), why: w });
    if (idx === MYTH_JAR_CARDS.length - 1) {
      onUpdateStore((prev) => ({ ...prev, done: { ...prev.done, mythjar: 1 } }));
      onDone('mythjar');
    }
  };

  return (
    <ActivityFrame
      backTo="c6-acts"
      title="The Myth Jar"
      lead="Breaking taboos, one card at a time. Drop each statement into the MYTH jar or the FACT jar."
      onGo={onGo}
    >
      <div className="jars">
        <button type="button" className="jar myth" onClick={() => pickJar(0)}>
          <div className="fill" style={{ height: `${Math.min(100, mythCount * 14)}%` }} />
          <b>MYTH</b>
          <span>{mythCount}</span>
        </button>

        <div className="mjcard">
          {idx >= MYTH_JAR_CARDS.length ? (
            <p>🎉</p>
          ) : (
            <>
              <small>{idx + 1} / {MYTH_JAR_CARDS.length}</small>
              <p>{MYTH_JAR_CARDS[idx][0]}</p>
            </>
          )}
        </div>

        <button type="button" className="jar fact" onClick={() => pickJar(1)}>
          <div className="fill" style={{ height: `${Math.min(100, factCount * 14)}%` }} />
          <b>FACT</b>
          <span>{factCount}</span>
        </button>
      </div>

      {feedback && (
        <div className={`fexp ${feedback.ok ? 'g' : 'y'}`}>
          <b>{feedback.ok ? 'Correct!' : 'Not quite.'} It&apos;s a {feedback.isFact ? 'FACT' : 'MYTH'}.</b>
          <p>{feedback.why}</p>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setIdx(idx + 1);
              setFeedback(null);
            }}
          >
            {idx === MYTH_JAR_CARDS.length - 1 ? 'See result' : 'Next card'}
          </button>
        </div>
      )}

      {idx >= MYTH_JAR_CARDS.length && (
        <>
          <FinaleBox
            msg={`You sorted all ${MYTH_JAR_CARDS.length}, with ${rightCount} spot on! Taboos: broken. 💪`}
            badge="Taboo breaker"
            next={['c6-acts', 'Back to activities']}
            onGo={onGo}
          />
          <p style={{ textAlign: 'center' }}>
            <button
              type="button"
              className="btn ghost"
              onClick={() => {
                setIdx(0);
                setMythCount(0);
                setFactCount(0);
                setRightCount(0);
                setFeedback(null);
              }}
            >
              Play again
            </button>
          </p>
        </>
      )}
    </ActivityFrame>
  );
}
