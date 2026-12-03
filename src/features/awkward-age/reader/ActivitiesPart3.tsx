'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ActivityFrame, FinaleBox, type ActivityCommonProps } from './ActivitiesPart1';
import { soundEngine } from './sound';

/* ================= Ch7: Body Signal Decoder ================= */
const SIGNALS: Array<[string, 0 | 1 | 2, string]> = [
  ['Mild cramps on day 1–2 of your period', 0, 'A little pain is normal. Your uterus is contracting.'],
  ['No period for 2+ months', 2, "That's called amenorrhea. Check with a doctor."],
  ['Missing a period once in your first years of periods', 1, 'Can happen while your body adjusts. Track it and tell a trusted adult.'],
  ["Pain so bad you skip school or can't sleep", 2, 'Pain that stops your life is a signal. See a doctor.'],
  ['Soaking a pad in 1–2 hours', 2, 'Very heavy bleeding (menorrhagia). See a doctor.'],
  ['Feeling tired and cranky before your period', 0, 'PMS in the luteal phase is common. Rest and be kind to yourself.'],
  ['Period lasting more than 7 days', 2, 'Could be a hormonal imbalance. Get it checked.'],
  ['Sudden facial hair and acne with missed periods', 2, 'Could be signs of PCOD/PCOS. Get tests done.'],
  ['Itching or a bad smell down there', 2, "Could be an infection. It's treatable, so tell an adult and see a doctor."],
  ['Skipping meals and very stressed, period a bit late', 1, 'Stress, sleep and food affect hormones. Look after yourself, track it, and talk to someone.'],
  ['No period yet at 15', 2, "A doctor's visit is a good idea."],
  ['Feeling bloated during your period', 0, 'Common! Warm water and light movement can help.'],
];
const SIG_LABELS: Array<[string, string]> = [
  ['🟢', 'Usually normal'],
  ['🟡', 'Track it + tell an adult'],
  ['🔴', 'See a doctor'],
];

export function DecoderActivity({ onUpdateStore, onDone, onGo }: ActivityCommonProps) {
  const [idx, setIdx] = useState(0);
  const [right, setRight] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);

  const answer = (choice: number) => {
    if (picked !== null || idx >= SIGNALS.length) return;
    soundEngine.unlock();
    const ok = choice === SIGNALS[idx][1];
    if (ok) {
      setRight((r) => r + 1);
      soundEngine.chime(860);
    } else {
      soundEngine.tone(330, 0.2, 'triangle', 0.04);
    }
    setPicked(choice);
    if (idx === SIGNALS.length - 1) {
      onUpdateStore((prev) => ({ ...prev, done: { ...prev.done, decoder: 1 } }));
      onDone('decoder');
    }
  };

  return (
    <ActivityFrame
      backTo="c7-acts"
      title="Body Signal Decoder"
      lead="Your body talks; you just have to listen properly, like Maasi says. For each signal, decide what to do."
      onGo={onGo}
    >
      {idx < SIGNALS.length ? (
        <div className="decoder">
          <div className="sigcard">
            <span className="sigic">📡</span>
            <p>{SIGNALS[idx][0]}</p>
          </div>
          {picked === null && (
            <div className="sigbtns">
              {SIG_LABELS.map(([e, t], i) => (
                <button key={t} type="button" onClick={() => answer(i)}>
                  <span>{e}</span>
                  {t}
                </button>
              ))}
            </div>
          )}
          <div className="fprog">
            {SIGNALS.map((_, i) => (
              <i key={i} className={`${i < idx ? 'ok' : ''}${i === idx ? ' cur' : ''}`} />
            ))}
          </div>
        </div>
      ) : (
        <>
          <FinaleBox
            msg={`You decoded ${right} of ${SIGNALS.length} signals! Listening to your body = being smart, not silly. 🩺`}
            badge="Body listener"
            next={['diary', 'Next: My Cycle Diary']}
            onGo={onGo}
          />
          <p style={{ textAlign: 'center' }}>
            <button
              type="button"
              className="btn ghost"
              onClick={() => {
                setIdx(0);
                setRight(0);
                setPicked(null);
              }}
            >
              Play again
            </button>
          </p>
        </>
      )}

      {picked !== null && idx < SIGNALS.length && (
        <div className={`fexp ${(['g', 'y', 'r'] as const)[SIGNALS[idx][1]]}`}>
          <b>
            {picked === SIGNALS[idx][1] ? 'Spot on!' : 'Look again:'}{' '}
            {SIG_LABELS[SIGNALS[idx][1]][0]} {SIG_LABELS[SIGNALS[idx][1]][1]}
          </b>
          <p>{SIGNALS[idx][2]}</p>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setIdx(idx + 1);
              setPicked(null);
            }}
          >
            {idx === SIGNALS.length - 1 ? 'See result' : 'Next signal'}
          </button>
        </div>
      )}

      <p className="now" style={{ fontSize: '12.5px', marginTop: '10px' }}>
        This is for learning, not diagnosis. If something worries you, talk to a parent and a doctor.
      </p>
    </ActivityFrame>
  );
}

/* ================= Ch7: My Cycle Diary ================= */
type CycleDay = { f: number; c: number; m: number | null };

export function DiaryActivity({ store, onUpdateStore, onDone, onGo }: ActivityCommonProps) {
  const cycleLog = (store.cycleLog || {}) as Record<string, CycleDay>;
  const [viewDate, setViewDate] = useState(() => {
    const d = new Date();
    d.setDate(1);
    return d;
  });
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [draft, setDraft] = useState<CycleDay>({ f: 0, c: 0, m: null });

  const FLOW = ['', '🩸', '🩸🩸', '🩸🩸🩸'];
  const MOODS = ['🙂', '😐', '😢', '😠', '😴'];
  const todayKey = new Date().toISOString().slice(0, 10);

  const y = viewDate.getFullYear();
  const m = viewDate.getMonth();
  const firstOffset = (new Date(y, m, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(y, m + 1, 0).getDate();

  const openDay = (k: string) => {
    soundEngine.unlock();
    setSelectedKey(k);
    setDraft(cycleLog[k] ? { ...cycleLog[k] } : { f: 0, c: 0, m: null });
  };

  const saveDay = () => {
    if (!selectedKey) return;
    soundEngine.chime(760);
    const nextLog = { ...cycleLog, [selectedKey]: draft };
    const markDone = Object.keys(nextLog).length >= 3;
    onUpdateStore((prev) => ({
      ...prev,
      cycleLog: nextLog,
      done: markDone ? { ...prev.done, diary: 1 } : prev.done,
    }));
    if (markDone) onDone('diary');
    setSelectedKey(null);
  };

  const clearDay = () => {
    if (!selectedKey) return;
    const nextLog = { ...cycleLog };
    delete nextLog[selectedKey];
    onUpdateStore((prev) => ({ ...prev, cycleLog: nextLog }));
    setSelectedKey(null);
  };

  const flowDays = Object.keys(cycleLog)
    .filter((k) => cycleLog[k]?.f > 0)
    .sort();
  const starts: string[] = [];
  flowDays.forEach((d, i) => {
    const prev = flowDays[i - 1];
    if (!prev || (new Date(d).getTime() - new Date(prev).getTime()) / 864e5 > 2) starts.push(d);
  });

  return (
    <ActivityFrame
      backTo="c7-acts"
      title="My Cycle Diary"
      lead="Like Gigi's glittery period journal: mark your days with a little red dot. Over time you'll learn your own rhythm."
      onGo={onGo}
    >
      <div className="cal">
        <div className="calh">
          <button
            type="button"
            className="ib"
            aria-label="Previous month"
            onClick={() => setViewDate(new Date(y, m - 1, 1))}
          >
            ‹
          </button>
          <b>{viewDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</b>
          <button
            type="button"
            className="ib"
            aria-label="Next month"
            onClick={() => setViewDate(new Date(y, m + 1, 1))}
          >
            ›
          </button>
        </div>

        <div className="calg">
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
            <em key={i}>{d}</em>
          ))}
          {Array.from({ length: firstOffset }).map((_, i) => (
            <span key={`empty-${i}`} />
          ))}
          {Array.from({ length: daysInMonth }).map((_, idx) => {
            const d = idx + 1;
            const k = new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);
            const v = cycleLog[k];
            return (
              <button
                key={k}
                type="button"
                className={`${v?.f ? `flow f${v.f}` : ''}${k === todayKey ? ' today' : ''}`}
                onClick={() => openDay(k)}
              >
                <b>{d}</b>
                <i>{v?.m != null ? MOODS[v.m] : ''}</i>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mini">
        {!starts.length ? (
          'Tap any day to log your flow, cramps and mood. Only you can see your log.'
        ) : (
          <>
            Last period started{' '}
            <b>{new Date(starts[starts.length - 1]).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}</b>.
          </>
        )}
        {Boolean(store.done?.diary) && (
          <p style={{ color: '#0faaa1', fontWeight: 700, margin: '8px 0 0' }}>
            Badge earned: Cycle tracker 📅
          </p>
        )}
      </div>

      {selectedKey && (
        <div className="mini">
          <b>{new Date(selectedKey).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' })}</b>
          <p>Flow</p>
          <div className="because">
            {['None', 'Light', 'Medium', 'Heavy'].map((t, i) => (
              <button key={t} type="button" aria-pressed={draft.f === i} onClick={() => setDraft({ ...draft, f: i })}>
                {t} {FLOW[i]}
              </button>
            ))}
          </div>
          <p>Cramps</p>
          <div className="because">
            {['None', 'Mild', 'Medium', 'Bad'].map((t, i) => (
              <button key={t} type="button" aria-pressed={draft.c === i} onClick={() => setDraft({ ...draft, c: i })}>
                {t}
              </button>
            ))}
          </div>
          <p>Mood</p>
          <div className="because">
            {MOODS.map((t, i) => (
              <button key={t} type="button" aria-pressed={draft.m === i} onClick={() => setDraft({ ...draft, m: i })}>
                {t}
              </button>
            ))}
          </div>
          <p className="flex flex-wrap gap-2 mt-3">
            <button type="button" className="btn" onClick={saveDay}>
              Save day
            </button>
            <button type="button" className="btn ghost" onClick={clearDay}>
              Clear
            </button>
          </p>
        </div>
      )}
    </ActivityFrame>
  );
}

/* ================= Ch8: The Pressure Cooker ================= */
const PRESSURES: Array<[string, string, Array<[string, 0 | 1, string]>]> = [
  ['🎂 Party uncle', '“Did you fill the JEE form? AIIMS is the dream, right?”', [['Smile and stay quiet, then feel terrible all night.', 0, 'Bottling it up keeps the steam inside.'], ["“I'm more fond of forests than formulas. I want to study environmental science.”", 1, 'Calm, kind and true, just like Gigi. Your dream is valid.'], ['Snap: “Mind your own business!”', 0, 'Rudeness adds more heat. Speak your truth politely.']]],
  ['📊 Toppers Club chat', 'Everyone is posting their marks. Yours are lower.', [['Compare all night and feel small.', 0, 'Comparison is a pressure booster.'], ["Mute the chat and compare with yesterday's me.", 1, 'Your only competition is who you were yesterday.'], ['Post fake marks to fit in.', 0, 'Pretending adds pressure. Real is rare.']]],
  ['😎 Friends', '“Bunk class with us, don\'t be boring!”', [["Go along so they don't laugh.", 0, 'Peer pressure wins when you ignore your own voice.'], ["“Not today. Let's hang out after school!”", 1, 'A clear no with a friendly plan B. Confident!'], ['Make up a lie and feel guilty.', 0, "You don't need excuses for your choices."]]],
  ['📉 Test result', 'You failed the maths test.', [['“I\'m just not smart.”', 0, 'One test is a moment, not your whole story.'], ["“What went wrong? I'll make a plan and ask for help.”", 1, 'Failure is feedback. Bounce back stronger!'], ['Hide the paper from your parents.', 0, 'Hiding grows the stress. Talking shrinks it.']]],
  ['📱 Scrolling', 'Everyone online looks perfect and happy.', [['Keep scrolling and feel worse.', 0, "Highlight reels aren't real life."], ['Close the app and do something you love.', 1, 'Real joy over reel joy.'], ['Edit your photos till you look “perfect”.', 0, 'You are already enough.']]],
];

export function CookerActivity({ onUpdateStore, onDone, onGo }: ActivityCommonProps) {
  const [idx, setIdx] = useState(0);
  const [pressure, setPressure] = useState(45);
  const [goodCount, setGoodCount] = useState(0);
  const [picked, setPicked] = useState<{ ok: boolean; why: string } | null>(null);

  const choose = (opt: [string, 0 | 1, string]) => {
    if (picked) return;
    soundEngine.unlock();
    const ok = opt[1] === 1;
    if (ok) {
      setGoodCount((g) => g + 1);
      setPressure((p) => Math.max(5, p - 40));
      soundEngine.whoosh();
    } else {
      setPressure((p) => Math.min(100, p + 12));
      soundEngine.tone(250, 0.25, 'triangle', 0.05);
    }
    setPicked({ ok, why: opt[2] });
    if (idx === PRESSURES.length - 1) {
      onUpdateStore((prev) => ({ ...prev, done: { ...prev.done, cooker: 1 } }));
      onDone('cooker');
    }
  };

  return (
    <ActivityFrame
      backTo="c8-acts"
      title="The Pressure Cooker"
      lead="Life keeps adding heat: expectations, comparisons, peer pressure. Choose the response that lets the steam out safely!"
      onGo={onGo}
    >
      <div className="cookwrap">
        <div className={`cooker${pressure > 70 ? ' hot' : ''}`}>
          <div className="steam" />
          <svg viewBox="0 0 160 150">
            <rect x="20" y="50" width="120" height="85" rx="16" fill="#b9c2cc" stroke="#7d8690" strokeWidth="3" />
            <rect x="10" y="40" width="140" height="18" rx="8" fill="#8b949e" />
            <rect x="72" y="22" width="16" height="20" rx="4" fill="#4b5563" />
            <rect x="140" y="44" width="18" height="8" rx="4" fill="#2a2233" />
            <circle cx="80" cy="95" r="26" fill="#fff" stroke="#7d8690" strokeWidth="3" />
            <path d="M58 104 A24 24 0 0 1 102 104" fill="none" stroke="#e6def0" strokeWidth="6" />
            <line
              x1="80"
              y1="95"
              x2="80"
              y2="75"
              stroke="#e0463c"
              strokeWidth="3"
              strokeLinecap="round"
              transform={`rotate(${-90 + pressure * 1.8} 80 95)`}
            />
          </svg>
          <b>Pressure {Math.round(pressure)}%</b>
        </div>

        <div className="pcard">
          {idx < PRESSURES.length ? (
            <>
              <small>{idx + 1}/{PRESSURES.length} · {PRESSURES[idx][0]}</small>
              <p className="pq">{PRESSURES[idx][1]}</p>
              {PRESSURES[idx][2].map((o, j) => (
                <button
                  key={j}
                  type="button"
                  className={`opt2${picked ? (o[1] ? ' good' : ' meh') : ''}`}
                  disabled={Boolean(picked)}
                  onClick={() => choose(o)}
                >
                  {o[0]}
                </button>
              ))}
            </>
          ) : (
            <p className="big2">Steam released! 🫖</p>
          )}
        </div>
      </div>

      {picked && idx < PRESSURES.length && (
        <div className={`fexp ${picked.ok ? 'g' : 'y'}`}>
          <b>{picked.ok ? 'Pssshhh… steam out!' : 'Hmm, still hot.'}</b>
          <p>{picked.why}</p>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setIdx(idx + 1);
              setPicked(null);
              setPressure((p) => Math.min(95, p + 18));
            }}
          >
            {idx === PRESSURES.length - 1 ? 'Finish' : 'Next pressure'}
          </button>
        </div>
      )}

      {idx >= PRESSURES.length && (
        <>
          <FinaleBox
            msg={`You chose the healthy release ${goodCount} of ${PRESSURES.length} times. Pressure is real, but so is your power to handle it.`}
            badge="Steam master"
            next={['mirror', 'Next: Mirror of Me']}
            onGo={onGo}
          />
          <p style={{ textAlign: 'center' }}>
            <button
              type="button"
              className="btn ghost"
              onClick={() => {
                setIdx(0);
                setPressure(45);
                setGoodCount(0);
                setPicked(null);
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

/* ================= Ch8: Mirror of Me ================= */
const STRENGTHS = ['Kind', 'Creative', 'Curious', 'Funny', 'Hard-working', 'Brave', 'Good listener', 'Nature lover', 'Loyal friend', 'Honest', 'Determined', 'Calm'];

export function MirrorActivity({ store, onUpdateStore, onDone, onGo }: ActivityCommonProps) {
  const saved = store.st_mir as { str?: string[]; proud?: string; wiped?: number } | undefined;
  const [strengths, setStrengths] = useState<string[]>(saved?.str || []);
  const [proud, setProud] = useState(saved?.proud || '');
  const [wiped, setWiped] = useState(saved?.wiped || 0);
  const [msg, setMsg] = useState('');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv || wiped > 0.5) return;
    const box = cv.parentElement;
    if (!box) return;
    cv.width = box.clientWidth;
    cv.height = box.clientHeight;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const g = ctx.createLinearGradient(0, 0, cv.width, cv.height);
    g.addColorStop(0, '#dfe6ee');
    g.addColorStop(1, '#c9d3de');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.fillStyle = '#ffffff88';
    ctx.font = '600 15px Poppins';
    ctx.textAlign = 'center';
    ctx.fillText('wipe me ✋', cv.width / 2, cv.height / 2);
  }, [wiped]);

  const wipeAt = (clientX: number, clientY: number) => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const r = cv.getBoundingClientRect();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(clientX - r.left, clientY - r.top, 26, 0, 7);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  };

  const saveMirror = () => {
    if (strengths.length < 3 || !proud.trim()) {
      setMsg('Pick 3 strengths and write one proud moment first.');
      return;
    }
    setWiped(1);
    onUpdateStore((prev) => ({
      ...prev,
      st_mir: { str: strengths, proud, wiped: 1 },
      done: { ...prev.done, mirror: 1 },
    }));
    onDone('mirror');
    soundEngine.chime(990);
    setMsg('Saved to your mirror. Badge earned: Self-worth star 🌟');
  };

  return (
    <ActivityFrame
      backTo="c8-acts"
      title="Mirror of Me"
      lead="Pressure fogs up how we see ourselves. Wipe the mirror with your finger or mouse to see what's really there, then fill it with your truth."
      onGo={onGo}
    >
      <div className="mirwrap">
        <div className="mirror">
          <div className="mtext">
            <b>You are more than your marks.</b>
            <span>{strengths.join(' · ')}</span>
            {proud && <em>“{proud}”</em>}
          </div>
          <canvas
            ref={canvasRef}
            style={{ opacity: wiped > 0.5 ? 0 : 1, pointerEvents: wiped > 0.5 ? 'none' : 'auto' }}
            onPointerDown={(e) => {
              drawingRef.current = true;
              soundEngine.unlock();
              e.currentTarget.setPointerCapture(e.pointerId);
              wipeAt(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (drawingRef.current) wipeAt(e.clientX, e.clientY);
            }}
            onPointerUp={() => {
              drawingRef.current = false;
              const cv = canvasRef.current;
              const ctx = cv?.getContext('2d');
              if (!cv || !ctx) return;
              const d = ctx.getImageData(0, 0, cv.width, cv.height).data;
              let clear = 0;
              for (let i = 3; i < d.length; i += 64) if (d[i] === 0) clear++;
              const ratio = clear / (d.length / 64);
              if (ratio > 0.5) {
                setWiped(1);
                soundEngine.chime(990);
              }
            }}
          />
        </div>

        <div>
          <p><b>Pick 3 strengths that are truly you</b></p>
          <div className="because">
            {STRENGTHS.map((w) => (
              <button
                key={w}
                type="button"
                aria-pressed={strengths.includes(w)}
                onClick={() => {
                  const next = strengths.includes(w)
                    ? strengths.filter((x) => x !== w)
                    : strengths.length < 3
                    ? [...strengths, w]
                    : strengths;
                  setStrengths(next);
                  soundEngine.tone(800, 0.1, 'sine', 0.03);
                }}
              >
                {w}
              </button>
            ))}
          </div>
          <p>
            <b>One thing I&apos;m proud of (not marks!)</b>
            <input
              type="text"
              maxLength={70}
              placeholder="I helped my little cousin learn to ride a cycle"
              value={proud}
              onChange={(e) => setProud(e.target.value)}
            />
          </p>
          <p>
            <button type="button" className="btn pink" onClick={saveMirror}>
              Save to my mirror
            </button>
          </p>
          {msg && <p style={{ color: '#0faaa1', fontWeight: 700 }}>{msg}</p>}
        </div>
      </div>
    </ActivityFrame>
  );
}

/* ================= Ch9: My Trusted Circle ================= */
const ROLES = ['Mom', 'Dad', 'Didi / Bhaiya', 'Grandparent', 'Aunt / Uncle', 'School counselor', 'Class teacher', 'Coach'];

export function CircleActivity({ store, onUpdateStore, onDone, onGo }: ActivityCommonProps) {
  const saved = store.st_circle as { people?: string[]; code?: string } | undefined;
  const people = saved?.people || [];
  const code = saved?.code || '';
  const [customName, setCustomName] = useState('');

  const persist = (nextPeople: string[], nextCode: string) => {
    const complete = nextPeople.length >= 3 && Boolean(nextCode);
    onUpdateStore((prev) => ({
      ...prev,
      st_circle: { people: nextPeople, code: nextCode },
      done: complete ? { ...prev.done, circle: 1 } : prev.done,
    }));
    if (complete) onDone('circle');
  };

  return (
    <ActivityFrame
      backTo="c9-acts"
      title="My Trusted Circle"
      lead="When something feels off, tell a trusted adult. Build your circle of 5, choose a family code word, and keep your safety card handy."
      onGo={onGo}
    >
      <div className="circwrap">
        <div className="tcircle">
          <div className="ring r1" />
          <div className="ring r2" />
          <div className="you2">YOU</div>
          {people.map((p, i) => {
            const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
            return (
              <button
                key={`${p}-${i}`}
                type="button"
                className="tp"
                style={{ left: `${50 + 38 * Math.cos(a)}%`, top: `${50 + 38 * Math.sin(a)}%` }}
                onClick={() => persist(people.filter((_, idx) => idx !== i), code)}
              >
                {p} ×
              </button>
            );
          })}
          <div className="hl">☎ 1098</div>
        </div>

        <div>
          <p><b>Add people you trust</b> ({people.length}/5)</p>
          <div className="because">
            {ROLES.map((r) => (
              <button
                key={r}
                type="button"
                disabled={people.includes(r) || people.length >= 5}
                onClick={() => {
                  soundEngine.chime(700 + people.length * 60);
                  persist([...people, r], code);
                }}
              >
                {r}
              </button>
            ))}
          </div>
          <div className="addrow">
            <input
              type="text"
              maxLength={22}
              placeholder="Or type a name"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
            />
            <button
              type="button"
              className="btn"
              disabled={people.length >= 5 || !customName.trim()}
              onClick={() => {
                persist([...people, customName.trim()], code);
                setCustomName('');
                soundEngine.chime(800);
              }}
            >
              Add
            </button>
          </div>
          <p style={{ marginTop: '14px' }}>
            <b>Our family code word</b> <small style={{ color: '#6c6178' }}>A secret sentence that means “I need help”.</small>
          </p>
          <div className="because">
            {['Blue lunchbox', 'I forgot my red folder', 'Is the cat fed?'].map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={code === c}
                onClick={() => {
                  soundEngine.chime(990);
                  persist(people, c);
                }}
              >
                {c}
              </button>
            ))}
          </div>
          <input
            type="text"
            maxLength={40}
            placeholder="…or make your own"
            value={code}
            onChange={(e) => persist(people, e.target.value)}
          />
        </div>
      </div>

      <div className="safecard">
        <b>🛡️ My Safety Card</b>
        <p>Trusted circle: {people.length ? people.join(', ') : <i>add people above</i>}</p>
        <p>
          Code word: <b>{code || <i>choose one</i>}</b> <small>(share it only with your circle)</small>
        </p>
        <p>Childline: <b>1098</b> (free, 24/7) · Emergency: <b>112</b></p>
        <p><i>Your boundaries aren&apos;t up for debate. Say No, get away, and tell.</i></p>
      </div>

      {people.length >= 3 && code && (
        <p style={{ textAlign: 'center', color: '#0faaa1', fontWeight: 700, marginTop: '12px' }}>
          Circle ready! Badge earned: Circle keeper 💜 Remember to tell your circle about your code word.
        </p>
      )}
    </ActivityFrame>
  );
}

/* ================= Ch9: Courtroom of Courage ================= */
const COURT_CASES: Array<[string, 0 | 1, string]> = [
  ['POCSO protects only girls.', 0, "It protects every child under 18, girl or boy. Gender doesn't matter."],
  ["If someone says “don't tell anyone” after doing something wrong, that's a warning sign.", 1, "Forcing secrets is a red flag. Safe adults don't ask kids to hide things."],
  ['You need proof before you can tell someone.', 0, "You don't need to prove anything. Just report."],
  ['Online messages asking for photos can be harassment.', 1, 'Asking for photos or private chats is online harassment.'],
  ["If the person is a teacher, uncle or coach, POCSO doesn't apply.", 0, 'No one, not teacher, not uncle, not coach, can escape punishment if they hurt a child.'],
  ['Childline 1098 is free and works 24/7.', 1, 'Free, friendly, safe. Any time.'],
  ['Weird compliments or dirty jokes from an adult can count as unwanted talk.', 1, "That's unwanted talk. It's okay to say no and tell someone."],
  ["If something unsafe happens to a child, it is never the child's fault.", 1, 'Never. Being safe is your right.'],
];

export function CourtActivity({ onUpdateStore, onDone, onGo }: ActivityCommonProps) {
  const [idx, setIdx] = useState(0);
  const [right, setRight] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);

  const vote = (v: 0 | 1) => {
    if (picked !== null || idx >= COURT_CASES.length) return;
    soundEngine.unlock();
    soundEngine.thump();
    const ok = v === COURT_CASES[idx][1];
    if (ok) setRight((r) => r + 1);
    setPicked(v);
    if (idx === COURT_CASES.length - 1) {
      onUpdateStore((prev) => ({ ...prev, done: { ...prev.done, court: 1 } }));
      onDone('court');
    }
  };

  return (
    <ActivityFrame
      backTo="c9-acts"
      title="Courtroom of Courage"
      lead="Court is in session! Advocate, decide each statement: TRUE or FALSE. Judge Riha will deliver the verdict."
      onGo={onGo}
    >
      <div className="court">
        <div className="bench">⚖️ <b>Judge Riha</b></div>
        {idx < COURT_CASES.length ? (
          <>
            <div className="claim">
              <small>Exhibit {idx + 1} of {COURT_CASES.length}</small>
              <p>“{COURT_CASES[idx][0]}”</p>
            </div>
            {picked === null && (
              <div className="cbtns">
                <button type="button" className="cb t" onClick={() => vote(1)}>TRUE</button>
                <button type="button" className="cb f" onClick={() => vote(0)}>FALSE</button>
              </div>
            )}
          </>
        ) : (
          <p className="big2" style={{ textAlign: 'center' }}>
            Every child has the right to be safe. Justice is your right.
          </p>
        )}
        <div className={`gavel${picked !== null ? ' bang' : ''}`}>🔨</div>
      </div>

      {picked !== null && idx < COURT_CASES.length && (
        <div className={`fexp ${picked === COURT_CASES[idx][1] ? 'g' : 'y'}`}>
          <b>
            {picked === COURT_CASES[idx][1] ? 'Objection sustained! ' : 'Overruled! '}
            It&apos;s {COURT_CASES[idx][1] ? 'TRUE' : 'FALSE'}.
          </b>
          <p>{COURT_CASES[idx][2]}</p>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setIdx(idx + 1);
              setPicked(null);
            }}
          >
            {idx === COURT_CASES.length - 1 ? 'Hear final verdict' : 'Next exhibit'}
          </button>
        </div>
      )}

      {idx >= COURT_CASES.length && (
        <>
          <FinaleBox
            msg={`You got ${right} of ${COURT_CASES.length} right. POCSO is your superpower. 💪`}
            badge="Courage keeper"
            next={['circle', 'Next: My Trusted Circle']}
            onGo={onGo}
          />
          <p style={{ textAlign: 'center' }}>
            <button
              type="button"
              className="btn ghost"
              onClick={() => {
                setIdx(0);
                setRight(0);
                setPicked(null);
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

/* ================= Epilogue: Dear Future Me ================= */
export function LetterActivity({ store, onUpdateStore, onDone, onGo }: ActivityCommonProps) {
  const saved = store.st_letter as { a?: string; b?: string; c?: string; open?: number; sealed?: number; at?: number } | undefined;
  const [a, setA] = useState(saved?.a || '');
  const [b, setB] = useState(saved?.b || '');
  const [c, setC] = useState(saved?.c || '');
  const [openDays, setOpenDays] = useState(saved?.open || 180);
  const [sealed, setSealed] = useState(Boolean(saved?.sealed));
  const [sealedAt, setSealedAt] = useState(saved?.at || 0);
  const [nowMs] = useState(() => Date.now());
  const [peeking, setPeeking] = useState(false);
  const [err, setErr] = useState('');

  if (sealed) {
    const leftDays = Math.ceil((sealedAt + openDays * 864e5 - nowMs) / 864e5);
    return (
      <ActivityFrame
        backTo="c10-acts"
        title="Dear Future Me"
        lead="Your letter is sealed. Future you will be so proud."
        onGo={onGo}
      >
        <div className="env sealed">
          <div className="flap" />
          <div className="wax">G</div>
          <p>{leftDays > 0 ? <>Opens in <b>{leftDays} day{leftDays === 1 ? '' : 's'}</b></> : <b>It&apos;s time! Open your letter.</b>}</p>
        </div>
        <p style={{ textAlign: 'center' }} className="flex flex-wrap justify-center gap-2">
          <button type="button" className="btn ghost" onClick={() => setPeeking(!peeking)}>
            {leftDays > 0 ? 'Peek anyway' : 'Open letter'}
          </button>
          <button type="button" className="btn ghost" onClick={() => setSealed(false)}>
            Write a new one
          </button>
        </p>
        {peeking && (
          <div className="paper" style={{ marginTop: '12px' }}>
            <p>Dear Future Me,</p>
            <p>Right now I&apos;m proud of: {a}</p>
            <p>The biggest thing I learned: {b}</p>
            <p>My promise to myself: {c}</p>
            <p>Love, Me 💜</p>
          </div>
        )}
      </ActivityFrame>
    );
  }

  return (
    <ActivityFrame
      backTo="c10-acts"
      title="Dear Future Me"
      lead="Gigi wrote to you at the end of the book. Now write to the girl you're becoming. Seal it, and it unlocks when you choose."
      onGo={onGo}
    >
      <div className="paper">
        <p>Dear Future Me,</p>
        <label>
          Right now I&apos;m proud of…
          <textarea rows={2} maxLength={200} value={a} onChange={(e) => setA(e.target.value)} />
        </label>
        <label>
          The biggest thing I learned from this book…
          <textarea rows={2} maxLength={200} value={b} onChange={(e) => setB(e.target.value)} />
        </label>
        <label>
          My promise to myself…
          <textarea rows={2} maxLength={200} value={c} onChange={(e) => setC(e.target.value)} />
        </label>
        <p>Love, Me 💜</p>
      </div>

      <p><b>Open it in</b></p>
      <div className="because">
        {[
          [30, '1 month'],
          [180, '6 months'],
          [365, '1 year'],
        ].map(([d, label]) => (
          <button
            key={d}
            type="button"
            aria-pressed={openDays === d}
            onClick={() => setOpenDays(Number(d))}
          >
            {label}
          </button>
        ))}
      </div>

      <p className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          className="btn pink"
          onClick={() => {
            if (!a.trim() || !b.trim() || !c.trim()) {
              setErr('Fill all three lines first.');
              return;
            }
            const now = Date.now();
            setErr('');
            setSealed(true);
            setSealedAt(now);
            soundEngine.unlock();
            soundEngine.thump();
            onUpdateStore((prev) => ({
              ...prev,
              st_letter: { a, b, c, open: openDays, sealed: 1, at: now },
              done: { ...prev.done, letter: 1 },
            }));
            onDone('letter');
          }}
        >
          Seal my letter 💌
        </button>
        {err && <span className="now" style={{ fontSize: '13px' }}>{err}</span>}
      </p>
    </ActivityFrame>
  );
}

/* ================= Epilogue: The Big Recap ================= */
const RECAP_QS: Array<[string, string, [string, string, string], 0 | 1 | 2]> = [
  ['Mind Matters', 'What breathing trick did Ms. Shruti teach Gigi?', ['4-4-4 breathing', 'Holding your breath for a minute', 'Breathing into a paper bag'], 0],
  ['Heart to Heart', "What's the best way to tell a friend you're hurt?", ['Ignore them for two days', 'An “I feel… when…” statement', 'Post a sad story about them'], 1],
  ['Cyber Safe', "A troll comments on your post. Gigi's guide says…", ['Clap back louder', 'Pause, block + report, talk to someone', 'Delete your account forever'], 1],
  ['Puberty Unplugged', 'Which gland is the “boss” that kicks off puberty?', ['Pituitary gland', 'Sweat gland', 'Thyroid gland'], 0],
  ['Red Dot Journey 1', 'Queen Ovulene is the star of which phase?', ['Menstrual phase', 'Ovulation', 'Luteal phase'], 1],
  ['Red Dot Journey 2', 'How often should you change a pad?', ['Once a day', 'Every 4–6 hours', 'Only when it leaks'], 1],
  ['Red Dot Journey 3', 'No period for 2+ months. What should you do?', ['Panic after reading reels', 'Check with a doctor', 'Ignore it'], 1],
  ['Breaking the Pressure', 'What did Gigi tell the party aunties she wants to study?', ['Medicine', 'Environmental science', 'Engineering'], 1],
  ['Smart Choices', "What is Childline's number in India?", ['1098', '100', '108'], 0],
];

export function RecapActivity({ store, onUpdateStore, onDone, onGo, readerName }: ActivityCommonProps & { readerName?: string }) {
  const saved = store.st_recap as { i?: number; right?: boolean[]; name?: string } | undefined;
  const [idx, setIdx] = useState(0);
  const [rightArr, setRightArr] = useState<boolean[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [certName, setCertName] = useState(saved?.name || readerName || '');

  const answer = (j: number) => {
    if (picked !== null) return;
    soundEngine.unlock();
    const ok = j === RECAP_QS[idx][3];
    if (ok) soundEngine.chime(700 + idx * 50);
    else soundEngine.tone(330, 0.2, 'triangle', 0.04);
    const nextRight = [...rightArr];
    nextRight[idx] = ok;
    setRightArr(nextRight);
    setPicked(j);
    if (idx === RECAP_QS.length - 1) {
      onUpdateStore((prev) => ({
        ...prev,
        st_recap: { i: RECAP_QS.length, right: nextRight, name: certName },
        done: { ...prev.done, recap: 1 },
      }));
      onDone('recap');
    }
  };

  const score = rightArr.filter(Boolean).length;
  const badges = Object.keys(store.done || {}).length;

  return (
    <ActivityFrame
      backTo="c10-acts"
      title="The Big Recap"
      lead={idx >= RECAP_QS.length ? 'You made it through the whole Awkward Age!' : 'One question from every chapter. Light up the whole path!'}
      onGo={onGo}
    >
      <div className="path">
        {RECAP_QS.map((r, i) => (
          <React.Fragment key={r[0]}>
            {i > 0 && <i />}
            <span
              className={`stop${i < idx ? (rightArr[i] ? ' ok' : ' meh') : i === idx ? ' cur' : ''}`}
              title={r[0]}
            >
              {i + 1}
            </span>
          </React.Fragment>
        ))}
      </div>

      {idx < RECAP_QS.length ? (
        <>
          <div className="rq">
            <small>Stop {idx + 1} · {RECAP_QS[idx][0]}</small>
            <p className="pq">{RECAP_QS[idx][1]}</p>
            {RECAP_QS[idx][2].map((o, j) => (
              <button
                key={o}
                type="button"
                className={`opt2${picked !== null ? (j === RECAP_QS[idx][3] ? ' good' : picked === j ? ' meh' : '') : ''}`}
                disabled={picked !== null}
                onClick={() => answer(j)}
              >
                {o}
              </button>
            ))}
          </div>
          {picked !== null && (
            <p style={{ textAlign: 'center', marginTop: '12px' }}>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setIdx(idx + 1);
                  setPicked(null);
                }}
              >
                {idx === RECAP_QS.length - 1 ? 'Get my certificate 🎓' : 'Next stop'}
              </button>
            </p>
          )}
        </>
      ) : (
        <>
          <div className="cert">
            <div className="seal">★</div>
            <small>Certificate of</small>
            <h3>Awkward Age Glow-Up</h3>
            <p>This certifies that</p>
            <input
              type="text"
              maxLength={30}
              placeholder="Your name"
              value={certName}
              onChange={(e) => {
                setCertName(e.target.value);
                onUpdateStore((prev) => ({ ...prev, st_recap: { ...(prev.st_recap || {}), name: e.target.value } }));
              }}
            />
            <p>
              completed all 9 chapters of <i>The Awkward Age</i>, scored <b>{score}/9</b> in the Big Recap and earned{' '}
              <b>{badges}</b> badge{badges === 1 ? '' : 's'}.
            </p>
            <p className="aff">“Tie the laces properly, be brave, and walk it anyway.”</p>
            <small>
              {new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })} · Infano.Care
            </small>
          </div>
          <p style={{ textAlign: 'center', marginTop: '14px' }} className="flex flex-wrap justify-center gap-2">
            <button
              type="button"
              className="btn ghost"
              onClick={() => {
                setIdx(0);
                setRightArr([]);
                setPicked(null);
              }}
            >
              Retake the recap
            </button>
            <button type="button" className="btn pink" onClick={() => onGo('home')}>
              Back to the library
            </button>
          </p>
        </>
      )}
    </ActivityFrame>
  );
}
