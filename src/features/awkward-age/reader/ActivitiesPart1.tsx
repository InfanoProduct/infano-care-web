'use client';

import React, { useEffect, useRef, useState } from 'react';
import { BOOK_ASSET_BASE } from '../catalog';
import { soundEngine } from './sound';
import type { ActivityId, BookState } from '../types';

export interface ActivityCommonProps {
  store: BookState;
  onUpdateStore: (updater: (prev: BookState) => BookState) => void;
  onDone: (id: ActivityId) => void;
  onGo: (target: string) => void;
}

export function ActivityFrame({
  backTo,
  title,
  lead,
  onGo,
  children,
}: {
  backTo: string;
  title: string;
  lead: string;
  onGo: (target: string) => void;
  children: React.ReactNode;
}) {
  return (
    <section className="screen">
      <button type="button" className="back" onClick={() => onGo(backTo)}>
        ← Activities
      </button>
      <div className="panel act">
        <h2>{title}</h2>
        <p className="lead">{lead}</p>
        {children}
      </div>
    </section>
  );
}

export function FinaleBox({
  msg,
  badge,
  next,
  onGo,
}: {
  msg: string;
  badge: string;
  next?: [string, string];
  onGo: (target: string) => void;
}) {
  return (
    <div className="mini fin">
      <p className="big">{msg}</p>
      <p>
        <b>Badge earned: {badge}.</b> It’s saved in your profile.
      </p>
      <p className="flex flex-wrap justify-center gap-2">
        {next && (
          <button type="button" className="btn pink" onClick={() => onGo(next[0])}>
            {next[1]}
          </button>
        )}
        <button type="button" className="btn ghost" onClick={() => onGo('profile')}>
          🏅 My badges
        </button>
      </p>
    </div>
  );
}

/* ---------------- Ch1: Calm the Storm ---------------- */
const WORRIES = [
  'What if everyone laughs again?',
  'What if I fail the test?',
  "Why can't I be more confident?",
  "Cousin's wedding pressure",
  'Trying to be "perfect"',
];
const STORM_TOOLS = [
  ['breathe', 'Breathe 4-4-4', 'like Ms. Shruti taught'],
  ['talk', 'Talk to someone', 'like Riha did'],
  ['write', 'Write it down', "Gigi's diary"],
  ['listen', 'Listen to calm', '432 Hz, eyes closed'],
  ['grat', 'Gratitude doodle', '3 small good things'],
] as const;
const SPOTS = [[6, 8], [56, 4], [30, 26], [66, 30], [4, 44], [44, 52], [74, 58]];

export function StormActivity({ store, onUpdateStore, onDone, onGo }: ActivityCommonProps) {
  const saved = store.st_storm as { w?: Array<{ t: string; d: number }> } | undefined;
  const worries = saved?.w?.length ? saved.w : WORRIES.map((t) => ({ t, d: 0 }));
  const [sel, setSel] = useState<number | null>(null);
  const [activeTool, setActiveTool] = useState<string | null>(null);
  const [addingWorry, setAddingWorry] = useState(false);
  const [newWorryText, setNewWorryText] = useState('');
  const [breathState, setBreathState] = useState<{ label: string; sub: string; big: boolean; running: boolean }>({
    label: 'Ready?',
    sub: 'tap start',
    big: false,
    running: false,
  });
  const [rihaReply, setRihaReply] = useState<string | null>(null);
  const [mySent, setMySent] = useState<string | null>(null);
  const [diaryText, setDiaryText] = useState('');
  const [gratPicks, setGratPicks] = useState<string[]>([]);
  const [hzPlaying, setHzPlaying] = useState(false);
  const hzStopRef = useRef<(() => void) | null>(null);

  useEffect(() => () => hzStopRef.current?.(), []);

  const leftCount = worries.filter((w) => !w.d).length;
  const frac = 1 - leftCount / worries.length;

  const completeCloud = () => {
    if (sel === null) return;
    soundEngine.chime();
    const nextW = worries.map((w, idx) => (idx === sel ? { ...w, d: 1 } : w));
    const nowLeft = nextW.filter((w) => !w.d).length;
    onUpdateStore((prev) => ({
      ...prev,
      st_storm: { w: nextW },
      done: nowLeft === 0 ? { ...prev.done, storm: 1 } : prev.done,
    }));
    if (nowLeft === 0) onDone('storm');
    setSel(null);
    setActiveTool(null);
    setRihaReply(null);
    setMySent(null);
    setGratPicks([]);
  };

  const runBreath = async () => {
    if (breathState.running) return;
    soundEngine.unlock();
    const seq: Array<[string, boolean, number]> = [
      ['Breathe in', true, 392],
      ['Hold', true, 0],
      ['Breathe out', false, 294],
    ];
    for (let i = 0; i < seq.length; i++) {
      const [label, big, f] = seq[i];
      if (f) soundEngine.tone(f, 3.8, 'sine', 0.025);
      for (let n = 4; n >= 1; n--) {
        setBreathState({ label, sub: String(n), big, running: true });
        await new Promise((r) => setTimeout(r, 1000));
      }
    }
    setBreathState({ label: 'Nice', sub: 'shoulders down', big: false, running: false });
  };

  const playHz10 = () => {
    if (hzPlaying) return;
    soundEngine.unlock();
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, ctx.currentTime);
      g.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 1);
      g.connect(ctx.destination);
      const o1 = ctx.createOscillator();
      const o2 = ctx.createOscillator();
      o1.frequency.value = 432;
      o2.frequency.value = 216;
      o1.connect(g);
      o2.connect(g);
      o1.start();
      o2.start();
      setHzPlaying(true);
      const stop = () => {
        try {
          g.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6);
          setTimeout(() => {
            try { o1.stop(); o2.stop(); void ctx.close(); } catch { /* ignore */ }
          }, 700);
        } catch { /* ignore */ }
        setHzPlaying(false);
      };
      hzStopRef.current = stop;
      setTimeout(stop, 10000);
    } catch { /* ignore */ }
  };

  return (
    <ActivityFrame
      backTo="c1-acts"
      title="Calm the Storm"
      lead="Gigi's head felt like a storm. Tap a worry cloud, then choose one of her tools to calm it. Every cloud you calm becomes a star."
      onGo={onGo}
    >
      <div
        className={`sky${leftCount === 0 ? ' calm' : ''}`}
        style={{
          background: `linear-gradient(hsl(${250 - frac * 10} ${30 + frac * 10}% ${35 - frac * 22}%), hsl(255 ${25 + frac * 15}% ${50 - frac * 30}%) 55%, hsl(270 35% ${72 - frac * 40}%))`,
        }}
      >
        <div className="fx" style={{ position: 'absolute', inset: 0 }}>
          {worries
            .filter((w) => w.d)
            .map((_, idx) => (
              <div
                key={idx}
                className="star"
                style={{
                  left: `${(idx * 17 + 11) % 86 + 6}%`,
                  top: `${(idx * 13 + 7) % 34 + 5}%`,
                  width: '18px',
                  height: '18px',
                }}
              >
                <svg viewBox="0 0 24 24">
                  <path fill="#ffe17a" d="M12 0c1 7 5 11 12 12-7 1-11 5-12 12-1-7-5-11-12-12 7-1 11-5 12-12z" />
                </svg>
              </div>
            ))}
        </div>
        <img className="gigi" src={`${BOOK_ASSET_BASE}/art/p14_gigi.webp`} alt="Gigi writing in her diary" />
        {worries.map((w, i) => {
          if (w.d) return null;
          const [x, y] = SPOTS[i % SPOTS.length];
          return (
            <button
              key={`${w.t}-${i}`}
              type="button"
              className="worry"
              style={{ left: `${Math.min(x, 55)}%`, top: `${y}%`, animationDelay: `${i * 0.6}s` }}
              aria-pressed={sel === i}
              onClick={() => {
                soundEngine.unlock();
                soundEngine.tone(520, 0.2, 'sine', 0.03);
                setSel(i);
                setActiveTool(null);
              }}
            >
              {w.t}
            </button>
          );
        })}
      </div>

      {leftCount > 0 && (
        <div className="now" style={{ fontSize: '14px', margin: '10px 0 0' }}>
          {sel !== null ? (
            <>
              Calm <b>&ldquo;{worries[sel]?.t}&rdquo;</b> with a tool below.
            </>
          ) : (
            `${leftCount} cloud${leftCount > 1 ? 's' : ''} left. Tap a cloud to start.`
          )}
        </div>
      )}

      <div className="tools">
        {STORM_TOOLS.map(([k, t, s]) => (
          <button
            key={k}
            type="button"
            className="tool"
            disabled={sel === null}
            onClick={() => setActiveTool(k)}
          >
            <b>{t}</b>
            <span>{s}</span>
          </button>
        ))}
      </div>

      {activeTool === 'breathe' && (
        <div className="mini">
          <b>One round of 4-4-4 breathing</b>
          <div className="breath">
            <div className={`orb${breathState.big ? ' big' : ''}`}>
              {breathState.label}
              <small>{breathState.sub}</small>
            </div>
            <button type="button" className="btn teal" disabled={breathState.running} onClick={() => void runBreath()}>
              Start
            </button>
          </div>
          <p style={{ margin: '12px 0 0' }}>
            <button type="button" className="btn" onClick={completeCloud}>
              I feel calmer
            </button>
          </p>
        </div>
      )}

      {activeTool === 'talk' && sel !== null && (
        <div className="mini">
          <b>Text Riha about it</b>
          <div className="chat me">{mySent || worries[sel]?.t}</div>
          {rihaReply && (
            <div className="chat">
              <b>Riha:</b> {rihaReply}
            </div>
          )}
          <div className="because">
            {[
              ['I just feel weird today.', "Hey, I'm here. Math tests are temporary but you're my constant. 💜"],
              ['Can we talk at lunch?', "Always. Neem tree spot? I'll bring chocolate 🍫"],
              ["I don't know what I feel.", "That's okay. Feelings are messy, and that's normal."],
            ].map(([msg, rep]) => (
              <button
                key={msg}
                type="button"
                onClick={() => {
                  setMySent(msg);
                  setRihaReply('typing…');
                  setTimeout(() => {
                    setRihaReply(rep);
                    soundEngine.chime(990);
                  }, 700);
                }}
              >
                {msg}
              </button>
            ))}
          </div>
          <p style={{ margin: '12px 0 0' }}>
            <button type="button" className="btn" onClick={completeCloud}>
              Done
            </button>
          </p>
        </div>
      )}

      {activeTool === 'write' && (
        <div className="mini">
          <label htmlFor="storm-dia">
            <b>Dear Diary,</b> write one or two lines. Only you will see this.
          </label>
          <textarea
            id="storm-dia"
            rows={3}
            placeholder="Today I felt… because…"
            value={diaryText}
            onChange={(e) => setDiaryText(e.target.value)}
          />
          <p style={{ margin: '12px 0 0' }}>
            <button type="button" className="btn" onClick={completeCloud}>
              Close my diary
            </button>
          </p>
        </div>
      )}

      {activeTool === 'listen' && (
        <div className="mini">
          <b>Close your eyes and listen for 10 seconds</b>
          <div className={`hz${hzPlaying ? ' on' : ''}`} style={{ marginTop: '8px' }}>
            <button type="button" className="btn teal" onClick={playHz10}>
              {hzPlaying ? 'Listening…' : 'Play calm tone'}
            </button>
            <div className="viz">
              {Array.from({ length: 14 }).map((_, i) => (
                <span key={i} />
              ))}
            </div>
          </div>
          <p style={{ margin: '12px 0 0' }}>
            <button type="button" className="btn" onClick={completeCloud}>
              Done
            </button>
          </p>
        </div>
      )}

      {activeTool === 'grat' && (
        <div className="mini">
          <b>Pick 3 small good things from today</b>
          <div className="doodles">
            {['🍫', '🌳', '🫧', '🌙', '⭐', '🐶', '🎧', '💌', '☕'].map((x) => {
              const pressed = gratPicks.includes(x);
              return (
                <button
                  key={x}
                  type="button"
                  aria-pressed={pressed}
                  onClick={() => {
                    soundEngine.tone(700 + Math.random() * 300, 0.15, 'sine', 0.03);
                    if (pressed) setGratPicks(gratPicks.filter((p) => p !== x));
                    else if (gratPicks.length < 3) setGratPicks([...gratPicks, x]);
                  }}
                >
                  {x}
                </button>
              );
            })}
          </div>
          <p style={{ margin: '12px 0 0' }}>
            <button type="button" className="btn" onClick={completeCloud}>
              Thank you, universe
            </button>
          </p>
        </div>
      )}

      {addingWorry && (
        <div className="mini">
          <label htmlFor="nw-in">
            <b>What&apos;s on your mind?</b> Only you can see it.
          </label>
          <input
            id="nw-in"
            type="text"
            maxLength={60}
            placeholder="e.g. My friend didn't reply"
            value={newWorryText}
            onChange={(e) => setNewWorryText(e.target.value)}
          />
          <p style={{ marginTop: '8px' }}>
            <button
              type="button"
              className="btn"
              onClick={() => {
                const v = newWorryText.trim();
                if (!v) return;
                onUpdateStore((prev) => ({ ...prev, st_storm: { w: [...worries, { t: v, d: 0 }] } }));
                setNewWorryText('');
                setAddingWorry(false);
              }}
            >
              Add cloud
            </button>
          </p>
        </div>
      )}

      {leftCount === 0 && (
        <div className="mini" style={{ textAlign: 'center' }}>
          <p style={{ font: 'italic 700 20px/1.4 Poppins,sans-serif', color: '#674b9b', margin: '4px 0' }}>
            &ldquo;I survived the storm, and now I see stars.&rdquo;
          </p>
          <p>
            You used Gigi&apos;s tools to calm every cloud. <b>Badge earned: Storm calmer.</b>
          </p>
          <p>
            <b>Which tool helped you most?</b>
          </p>
          <div className="because justify-center">
            {STORM_TOOLS.map(([k, t]) => (
              <button
                key={k}
                type="button"
                aria-pressed={store.favTool === k}
                onClick={() => onUpdateStore((prev) => ({ ...prev, favTool: k }))}
              >
                {t}
              </button>
            ))}
          </div>
          {Boolean(store.favTool) && (
            <p style={{ color: '#0faaa1' }}>Saved. Keep this tool for your next stormy day.</p>
          )}
          <p className="flex flex-wrap justify-center gap-2 mt-3">
            <button
              type="button"
              className="btn ghost"
              onClick={() => onUpdateStore((prev) => ({ ...prev, st_storm: undefined }))}
            >
              Play again
            </button>
            <button type="button" className="btn pink" onClick={() => onGo('mood')}>
              Next: Color My Mood
            </button>
          </p>
        </div>
      )}

      <p style={{ marginTop: '12px' }} className="flex flex-wrap gap-2">
        <button type="button" className="btn ghost" onClick={() => setAddingWorry(true)}>
          + Add my own worry
        </button>
        <button
          type="button"
          className="btn ghost"
          onClick={() => {
            setSel(null);
            setActiveTool(null);
            onUpdateStore((prev) => ({ ...prev, st_storm: undefined }));
          }}
        >
          Start over
        </button>
      </p>
    </ActivityFrame>
  );
}

/* ---------------- Ch1: Color My Mood ---------------- */
const TIMES = ['Morning', 'Noon', 'Evening', 'Night'];
const MOOD_LIST = [
  ['Angry', '#e0463c'],
  ['Content', '#f2a63b'],
  ['Happy', '#4caf6a'],
  ['Sad', '#4f86c6'],
  ['Drained', '#8e8a96'],
  ['Afraid', '#7d4fa8'],
] as const;
const MOOD_TIPS: Record<string, string> = {
  Angry: 'Anger is a signal that something matters to you. Try a slow breath before you act.',
  Content: 'Content means "I\'m okay right now". That is worth noticing.',
  Happy: 'Happy is warm and light. Save what gave you this feeling.',
  Sad: 'Sad is a natural release. Be gentle with yourself today.',
  Drained: 'Feeling drained is your mind asking for rest. Sleep, water and quiet time help.',
  Afraid: 'Fear can feel big. Naming it is brave. Share it with a trusted adult or friend.',
};

function arcPath(i: number, r = 140, c = 150) {
  const a0 = ((i * 90 - 90) * Math.PI) / 180;
  const a1 = (((i + 1) * 90 - 90) * Math.PI) / 180;
  return `M${c} ${c}L${c + r * Math.cos(a0)} ${c + r * Math.sin(a0)}A${r} ${r} 0 0 1 ${c + r * Math.cos(a1)} ${c + r * Math.sin(a1)}Z`;
}

export function MoodActivity({ store, onUpdateStore, onDone, onGo }: ActivityCommonProps) {
  const [cols, setCols] = useState<Array<string | null>>([null, null, null, null]);
  const [feels, setFeels] = useState<Array<string | null>>([null, null, null, null]);
  const [slice, setSlice] = useState(0);
  const [why, setWhy] = useState('');
  const [tip, setTip] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  const moods = (Array.isArray(store.moods) ? store.moods : []) as Array<{ cols: Array<string | null>; text: string; date: string }>;

  const pickColor = (name: string, color: string) => {
    soundEngine.unlock();
    const nextCols = cols.slice();
    const nextFeels = feels.slice();
    nextCols[slice] = color;
    nextFeels[slice] = name;
    setCols(nextCols);
    setFeels(nextFeels);
    setTip(`Ms. Shruti says: ${MOOD_TIPS[name] || ''}`);
    soundEngine.chime(600 + slice * 80);
    const nx = nextCols.findIndex((x) => !x);
    if (nx >= 0) setTimeout(() => setSlice(nx), 450);
  };

  const saveCard = () => {
    if (!cols.some(Boolean)) {
      setTip('Colour at least one slice first.');
      return;
    }
    const f = (feels[slice] || 'okay').toLowerCase();
    const text = `Today I felt ${f} in the ${TIMES[slice].toLowerCase()} because ${why.trim() || 'it was that kind of day'}.`;
    const card = {
      cols: cols.slice(),
      text,
      date: new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' }),
    };
    onUpdateStore((prev) => ({
      ...prev,
      moods: [...(Array.isArray(prev.moods) ? prev.moods : []), card],
      done: { ...prev.done, mood: 1 },
    }));
    onDone('mood');
    soundEngine.chime();
    setSavedNotice(true);
  };

  return (
    <ActivityFrame
      backTo="c1-acts"
      title="Color My Mood"
      lead="Like Gigi with Ms. Shruti's Mood Meter: pick a time of day, then the colour that matches how you felt."
      onGo={onGo}
    >
      <div className="moodwrap">
        <div>
          <svg viewBox="0 0 300 300" className="pie">
            {cols.map((c, i) => (
              <path
                key={i}
                d={arcPath(i)}
                fill={c || '#efe8f4'}
                className={slice === i ? 'sel' : undefined}
                onClick={() => setSlice(i)}
                style={{ cursor: 'pointer' }}
              />
            ))}
            {TIMES.map((t, i) => {
              const a = ((i * 90 - 45) * Math.PI) / 180;
              return (
                <text key={t} x={150 + 85 * Math.cos(a)} y={150 + 85 * Math.sin(a) + 4} textAnchor="middle">
                  {t}
                </text>
              );
            })}
          </svg>
          <div className="times" role="group" aria-label="Time of day">
            {TIMES.map((t, i) => (
              <button key={t} type="button" aria-pressed={slice === i} onClick={() => setSlice(i)}>
                {t}
              </button>
            ))}
          </div>
        </div>

        <div>
          <b>How did you feel in the {TIMES[slice].toLowerCase()}?</b>
          <div className="sw" style={{ marginTop: '8px' }}>
            {MOOD_LIST.map(([m, c]) => (
              <button
                key={m}
                type="button"
                style={{ background: c }}
                aria-pressed={feels[slice] === m}
                onClick={() => pickColor(m, c)}
              >
                {m}
              </button>
            ))}
          </div>
          <p style={{ minHeight: '3em', color: '#5a5163', fontSize: '14.5px', margin: '10px 0 0' }}>{tip}</p>
        </div>
      </div>

      <div className="sentence">
        “Today I felt {(feels[slice] || 'okay').toLowerCase()} in the {TIMES[slice].toLowerCase()} because{' '}
        <span style={{ color: '#e41e66' }}>{why || '…'}</span>.”
      </div>

      <div className="because">
        {['I had a test', 'my friend helped me', 'I was tired', 'someone was kind', 'I got time to rest', 'I felt left out'].map((x) => (
          <button key={x} type="button" onClick={() => setWhy(x)}>
            {x}
          </button>
        ))}
      </div>

      <input
        type="text"
        maxLength={80}
        placeholder="…or write your own reason"
        value={why}
        onChange={(e) => setWhy(e.target.value)}
      />

      <p style={{ marginTop: '12px' }}>
        <button type="button" className="btn pink" onClick={saveCard}>
          Save my mood card
        </button>{' '}
        <span style={{ fontSize: '13px', color: '#6c6178' }}>Saved privately in your profile.</span>
      </p>

      {savedNotice && <p style={{ color: '#0faaa1', fontWeight: 600 }}>Saved! Badge earned: Mood artist.</p>}

      {moods.length > 0 && (
        <>
          <h3 className="th" style={{ marginTop: '22px' }}>
            My mood journal
          </h3>
          <div className="journal">
            {moods
              .slice()
              .reverse()
              .map((c, idx) => (
                <div key={idx} className="mcard">
                  <svg viewBox="0 0 300 300" width={120} height={120}>
                    {c.cols.map((col, j) => (
                      <path key={j} d={arcPath(j)} fill={col || '#efe8f4'} />
                    ))}
                  </svg>
                  <div>
                    <q>{c.text}</q>
                    <small>{c.date}</small>
                  </div>
                </div>
              ))}
          </div>
        </>
      )}
    </ActivityFrame>
  );
}

/* ---------------- Ch2: Red Flag, Green Flag ---------------- */
const FLAG_CARDS: Array<[string, string, string, 'g' | 'y' | 'r', string, string]> = [
  ['Tanvi', 'Can I hug you?', '(and waits for your answer)', 'g', "Asking first and waiting for your answer is respect. That's a green light.", 'Yes! Bring it in 🤗  or  Not right now, but thanks for asking.'],
  ['Squad', "Come onnn! We're your besties! You HAVE to tell us your crush!", '', 'r', "Real friends don't push you to share what you're not ready to share. “Besties” isn't a password to your private stuff.", 'You can ask. But I can say no. Not today, guys.'],
  ['Riha', 'So these days you only celebrate with popular people, yes?', '(you DID text her)', 'r', "This is guilt-tripping: instead of saying “I felt left out”, she blames you for something you didn't do.", 'I did text you this morning. Did you feel left out? I care about you.'],
  ['Saira', 'Hey, I felt a bit left out yesterday. Can we talk?', '', 'g', 'This is how healthy friends share feelings: honest, calm and about themselves, not blaming you.', 'Of course. Thanks for telling me. Lunch?'],
  ['Classmate', 'Send me your Insta password, I just want to see something 👀', '', 'r', 'Your passwords are yours alone. Anyone who asks for them is crossing a boundary, even as a “joke”.', 'No bro, Insta is personal.'],
  ['Friend', 'Jokes about your skin in front of everyone. You laugh… but it stings.', '', 'y', 'Yellow: you feel uncomfortable but don’t know how to say it. Your feeling is valid. A quiet word later can fix it.', 'Hey, that joke stung a bit. Can you not do that?'],
  ['Friend', "I'm so sorry I forgot your birthday. I made you a card 💌", '', 'g', "Owning a mistake and saying sorry is brave. That's a green flag friend.", 'Aww, thank you. That means a lot.'],
  ['Friend', "If you were a REAL friend, you'd bunk class and come with me.", '', 'r', "“If you were a real friend…” is pressure dressed up as friendship. You can be a good friend and still say no.", "I am your friend, and I'm still saying no. Let's hang out after school."],
  ['Friend', "That never happened. You're way too sensitive.", '(about something that did happen)', 'r', 'This is gaslighting: making you doubt your own memory and feelings. Trust what you know.', 'I remember it clearly, and it hurt. My feelings are real.'],
  ['Riha', 'U ok? Call if u wanna talk 🧡', '', 'g', 'Checking in without pressure. Green, green, green.', 'Thanks Riha. Can I call in 10?'],
  ['Squad Goals', 'Your “Good morning, besties 💖” sticker… no replies all day.', '', 'y', 'Yellow: it feels bad, but it might be nothing. Like Gigi, ask instead of guessing.', 'Hey, I sent a sticker and no one replied. Everything okay?'],
  ['Cousin', 'Keeps asking for your diary after you said no.', '', 'r', 'Asking once is fine. Ignoring your “no” is a red flag.', "I said no, and I mean it. It's private."],
];
const FL_LABEL = { g: 'green 💚', y: 'yellow 💛', r: 'red 🚩' };

export function FlagsActivity({ store, onUpdateStore, onDone, onGo }: ActivityCommonProps) {
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Array<'g' | 'y' | 'r'>>([]);
  const [picked, setPicked] = useState<'g' | 'y' | 'r' | null>(null);

  const doneAll = idx >= FLAG_CARDS.length;
  const correctCount = answers.filter((a, i) => a === FLAG_CARDS[i]?.[3]).length;

  const choose = (f: 'g' | 'y' | 'r') => {
    if (picked || doneAll) return;
    soundEngine.unlock();
    const ok = f === FLAG_CARDS[idx][3];
    if (ok) soundEngine.chime(880);
    else soundEngine.tone(330, 0.25, 'triangle', 0.04);
    const nextAns = [...answers];
    nextAns[idx] = f;
    setAnswers(nextAns);
    setPicked(f);
    if (idx === FLAG_CARDS.length - 1) {
      onUpdateStore((prev) => ({ ...prev, done: { ...prev.done, flags: 1 } }));
      onDone('flags');
    }
  };

  return (
    <ActivityFrame
      backTo="c2-acts"
      title="Red Flag, Green Flag"
      lead="Real situations from Gigi's world. Tap red (not okay), yellow (iffy), or green (healthy)."
      onGo={onGo}
    >
      {!doneAll ? (
        <div className="deckwrap">
          <div className="deck">
            <div className="fcard">
              <div className="who">{FLAG_CARDS[idx][0]}</div>
              <div className="msg">{FLAG_CARDS[idx][1]}</div>
              {FLAG_CARDS[idx][2] && <div className="note">{FLAG_CARDS[idx][2]}</div>}
            </div>
          </div>

          {!picked && (
            <div className="flagbtns">
              <button type="button" className="fb r" onClick={() => choose('r')}>
                <span>✕</span>Red
              </button>
              <button type="button" className="fb y" onClick={() => choose('y')}>
                <span>!</span>Yellow
              </button>
              <button type="button" className="fb g" onClick={() => choose('g')}>
                <span>✓</span>Green
              </button>
            </div>
          )}

          <div className="fprog">
            {FLAG_CARDS.map((c, i) => (
              <i key={i} className={`${answers[i] ? (answers[i] === c[3] ? 'ok' : 'no') : ''}${i === idx ? ' cur' : ''}`} />
            ))}
          </div>

          {picked && (
            <div className={`fexp ${FLAG_CARDS[idx][3]}`}>
              <b>
                {picked === FLAG_CARDS[idx][3] ? 'Good eye!' : 'Look again:'} It&apos;s {FL_LABEL[FLAG_CARDS[idx][3]]}
              </b>
              <p>{FLAG_CARDS[idx][4]}</p>
              <div className="say">
                <span>What you could say</span>“{FLAG_CARDS[idx][5]}”
              </div>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setPicked(null);
                  setIdx(idx + 1);
                }}
              >
                {idx === FLAG_CARDS.length - 1 ? 'See my result' : 'Next card'}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="mini" style={{ textAlign: 'center' }}>
          <p style={{ font: '700 22px Poppins,sans-serif', color: '#674b9b', margin: '4px 0' }}>
            You spotted {correctCount} of {FLAG_CARDS.length}!
          </p>
          <p>
            {correctCount >= 10
              ? 'Flag-spotting pro. Gigi would be proud.'
              : 'Great eye! Trust that gut feeling.'}{' '}
            <b>Badge earned: Flag spotter.</b>
          </p>
          <p>
            <b>Pick your go-to boundary line</b>
          </p>
          <div className="because justify-center">
            {['You can ask. But I can say no.', "That's private.", 'I need some time to think.', 'That hurt my feelings.'].map((line) => (
              <button
                key={line}
                type="button"
                aria-pressed={store.myline === line}
                onClick={() => onUpdateStore((prev) => ({ ...prev, myline: line }))}
              >
                {line}
              </button>
            ))}
          </div>
          <p className="flex flex-wrap justify-center gap-2 mt-3">
            <button
              type="button"
              className="btn ghost"
              onClick={() => {
                setIdx(0);
                setAnswers([]);
                setPicked(null);
              }}
            >
              Play again
            </button>
            <button type="button" className="btn pink" onClick={() => onGo('chat')}>
              Next: Speak Your Truth
            </button>
          </p>
        </div>
      )}
    </ActivityFrame>
  );
}

/* ---------------- Ch2: Speak Your Truth ---------------- */
const SCENES = [
  {
    title: 'Squad Goals 👑',
    sub: 'Saira, Tanvi, Gigi',
    intro: [
      ['Saira', '😂😂 this reel'],
      ['Tanvi', 'DEAD 💀'],
      ['me', 'Good morning, besties 💖'],
      ['sys', 'Yesterday · no replies'],
      ['sys', "Today at school, they didn't even make space for you."],
    ],
    ask: 'What does Gigi send?',
    opts: [
      ['p', "It's fine 🙂 whatever", [['Saira', 'ok 👍'], ['sys', 'Nobody notices anything is wrong. The hurt stays inside.']], "Passive: you bottle it up. Friends can't fix what they don't know about.", 15],
      ['a', 'Wow. Thanks for ignoring me, “besties” 🙄', [['Saira', '??? chill'], ['Tanvi', 'what is your problem today'], ['sys', 'Now everyone is defensive.']], 'Aggressive: the feeling is real, but blaming makes people defend instead of listen.', 30],
      ['s', 'Hey, I sent a sticker yesterday and no one replied. Did I do something wrong? I felt a bit hurt.', [['Saira', 'Dude what? Nooo! We were all watching that silly movie 😭'], ['Tanvi', "Facts! We didn't even check properly. Sorry, G! 💜"], ['Saira', '🤗 group hug!!']], 'Assertive: honest, calm, about how YOU felt. This is what gives friends a chance to fix it.', 100],
    ] as const,
  },
  {
    title: 'Mumma ❤️',
    sub: 'Late at night',
    intro: [
      ['sys', "Gigi hasn't felt like herself for weeks. Teacher scolding, fights with Kiki didi, a mean comment on her reel…"],
      ['sys', 'Her diary says: “Dear Brain, why are you always so full?”'],
    ],
    ask: 'How does Gigi start the talk?',
    opts: [
      ['p', 'Nothing. Goodnight.', [['Mumma', 'Goodnight beta. Sleep early.'], ['sys', 'The lump in her throat stays.']], "Passive: “nothing” keeps the door shut. Parents can't help with what they can't see.", 15],
      ['a', 'You never understand me anyway.', [['Mumma', 'What is this attitude now?'], ['sys', 'The talk turns into a fight.']], "Aggressive: starting with blame makes it about who's wrong, not about what you feel.", 30],
      ['s', "Mumma, can we talk? I need to tell you something, clearly. I'm not okay.", [['Mumma', "Sit down, Gigi. I'm all ears. ❤️"], ['Mumma', "I should hear you more often. Now onwards, one rule: we don't bottle things. We talk. Deal?"], ['me', 'Deal. 🥹']], "Assertive: you asked for time and named the feeling. That's how the bridge called understanding gets built.", 100],
    ] as const,
  },
];

export function ChatActivity({ store, onUpdateStore, onDone, onGo }: ActivityCommonProps) {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [messages, setMessages] = useState<Array<[string, string]>>(SCENES[0].intro.map((m) => [m[0], m[1]]));
  const [conn, setConn] = useState(50);
  const [feedback, setFeedback] = useState<{ kind: string; title: string; text: string } | null>(null);
  const [inBuilder, setInBuilder] = useState(false);

  const ist = (store.istate as { f?: string; w?: string; n?: string } | undefined) || { f: 'left out', w: '', n: '' };
  const [feeling, setFeeling] = useState(ist.f || 'left out');
  const [whenText, setWhenText] = useState(ist.w || '');
  const [needText, setNeedText] = useState(ist.n || '');
  const [copied, setCopied] = useState('');

  const loadScene = (i: number) => {
    setSceneIdx(i);
    setMessages(SCENES[i].intro.map((m) => [m[0], m[1]]));
    setConn(50);
    setFeedback(null);
  };

  const pickOption = (opt: (typeof SCENES)[number]['opts'][number]) => {
    soundEngine.unlock();
    const [kind, sent, replies, desc, meterVal] = opt;
    setMessages((prev) => [...prev, ['me', sent], ...replies.map((r) => [r[0], r[1]] as [string, string])]);
    setConn(meterVal);
    if (kind === 's') {
      soundEngine.chime();
      setFeedback({ kind: 'g', title: "That's speaking your truth 💚", text: desc });
    } else {
      setFeedback({
        kind: kind === 'a' ? 'r' : 'y',
        title: kind === 'a' ? 'Ouch. That got heated.' : 'Hmm. Nothing changed.',
        text: desc,
      });
    }
  };

  const saveIStatement = (f: string, w: string, n: string) => {
    onUpdateStore((prev) => ({
      ...prev,
      istate: { f, w, n },
      done: { ...prev.done, chat: 1 },
    }));
    onDone('chat');
  };

  if (inBuilder) {
    const preview = `I feel ${feeling} when ${whenText || '…'}. Could we ${needText || '…'}?`;
    return (
      <ActivityFrame
        backTo="c2-acts"
        title="Speak Your Truth"
        lead="Build your own I-statement using Gigi's magic formula."
        onGo={onGo}
      >
        <div className="mini">
          <h3 className="th" style={{ marginTop: 0 }}>
            Build your I-statement
          </h3>
          <p>
            The magic formula Gigi used: <b>I feel… when… Could we…?</b>
          </p>
          <p>
            <b>I feel</b>
          </p>
          <div className="because">
            {['left out', 'hurt', 'ignored', 'confused', 'pressured', 'stressed', 'not okay'].map((x) => (
              <button
                key={x}
                type="button"
                aria-pressed={feeling === x}
                onClick={() => {
                  setFeeling(x);
                  saveIStatement(x, whenText, needText);
                  soundEngine.tone(700, 0.12, 'sine', 0.03);
                }}
              >
                {x}
              </button>
            ))}
          </div>
          <p>
            <b>when…</b>
            <input
              type="text"
              maxLength={80}
              placeholder="no one replied to my message"
              value={whenText}
              onChange={(e) => {
                setWhenText(e.target.value);
                saveIStatement(feeling, e.target.value, needText);
              }}
            />
          </p>
          <p>
            <b>Could we…?</b>
            <input
              type="text"
              maxLength={80}
              placeholder="talk at lunch"
              value={needText}
              onChange={(e) => {
                setNeedText(e.target.value);
                saveIStatement(feeling, whenText, e.target.value);
              }}
            />
          </p>
          <div className="preview">
            <div className="msgb me">{preview}</div>
          </div>
          <p className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="btn ghost"
              onClick={() => {
                void navigator.clipboard.writeText(preview).then(
                  () => setCopied('Copied!'),
                  () => setCopied('Copy blocked')
                );
              }}
            >
              Copy my message
            </button>
            {copied && <span style={{ fontSize: '13px', color: '#0faaa1' }}>{copied}</span>}
          </p>
          <p style={{ fontSize: '13.5px', color: '#6c6178' }}>
            Saved privately in your profile. Badge earned: Truth speaker.
          </p>
          <p className="flex flex-wrap gap-2">
            <button
              type="button"
              className="btn ghost"
              onClick={() => {
                setInBuilder(false);
                loadScene(0);
              }}
            >
              Replay the chats
            </button>
            <button type="button" className="btn pink" onClick={() => onGo('c2-acts')}>
              Back to activities
            </button>
          </p>
        </div>
      </ActivityFrame>
    );
  }

  const sc = SCENES[sceneIdx];
  return (
    <ActivityFrame
      backTo="c2-acts"
      title="Speak Your Truth"
      lead="Be Gigi. Choose what to send and see how it lands. There's no wrong try. You can always rewind."
      onGo={onGo}
    >
      <div className="phone">
        <div className="phead">
          <b>{sc.title}</b>
          <span>{sc.sub}</span>
        </div>
        <div className="pbody">
          {messages.map(([who, t], i) =>
            who === 'sys' ? (
              <div key={i} className="sysmsg">
                {t}
              </div>
            ) : (
              <div key={i} className={`msgb${who === 'me' ? ' me' : ''}`}>
                {who !== 'me' && <b>{who}</b>}
                {t}
              </div>
            )
          )}
        </div>
        {!feedback && (
          <div className="pchoices">
            <p>{sc.ask}</p>
            {sc.opts.map((o, j) => (
              <button key={j} type="button" onClick={() => pickOption(o)}>
                {o[1]}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="meterrow">
        <span>Connection</span>
        <div className="cm">
          <i
            style={{
              width: `${conn}%`,
              background: conn > 70 ? '#25c06a' : conn > 25 ? '#f2a63b' : '#e0463c',
            }}
          />
        </div>
      </div>

      {feedback && (
        <div className={`fexp ${feedback.kind}`}>
          <b>{feedback.title}</b>
          <p>{feedback.text}</p>
          {feedback.kind === 'g' ? (
            <button
              type="button"
              className="btn"
              onClick={() => {
                if (sceneIdx < SCENES.length - 1) loadScene(sceneIdx + 1);
                else {
                  saveIStatement(feeling, whenText, needText);
                  setInBuilder(true);
                }
              }}
            >
              {sceneIdx < SCENES.length - 1 ? 'Next chat: Mumma' : 'Build my own I-statement'}
            </button>
          ) : (
            <button type="button" className="btn" onClick={() => loadScene(sceneIdx)}>
              Rewind and try again
            </button>
          )}
        </div>
      )}
    </ActivityFrame>
  );
}
