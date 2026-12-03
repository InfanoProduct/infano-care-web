'use client';

import React, { useEffect, useRef, useState } from 'react';
import { soundEngine } from './sound';
import type { ActivityId, BookState } from '../types';

const MOODS = [
  ['Angry', '#e0463c', 'Red'],
  ['Content', '#f2a63b', 'Yellow'],
  ['Happy', '#4caf6a', 'Green'],
  ['Sad', '#4f86c6', 'Blue'],
  ['Drained', '#8e8a96', 'Grey'],
  ['Afraid', '#7d4fa8', 'Purple'],
] as const;

const MOOD_MSG: Record<string, string> = {
  Angry: 'Anger is a signal that something matters to you. Try a slow breath before you act.',
  Content: 'Content means "I\'m okay right now". That is worth noticing.',
  Happy: 'Happy is warm and light. Save what gave you this feeling.',
  Sad: 'Sad is a natural release. Be gentle with yourself today.',
  Drained: 'Feeling drained is your mind asking for rest. Sleep, water and quiet time help.',
  Afraid: 'Fear can feel big. Naming it is brave. Share it with a trusted adult or friend.',
};

const QUIZ: Array<[string, [string, string, string]]> = [
  ['Your friend tells you a secret. You…', ['Tell only one more person. Not a big deal, right?', 'Keep it locked. A pinky promise means pinky promise.', 'Forget the secret and change the topic next time.']],
  ['Your BFF cancels last-minute plans. You…', ['Ignore her and don’t talk for two days.', 'Ask her if everything’s okay, then share how you felt.', 'Feel bad but pretend it doesn’t matter.']],
  ['A classmate is being bullied. Your friend is laughing. You…', ['Join in. You don’t want to feel left out.', 'Tell your friend it’s not cool. Help the classmate.', 'Stay silent. It’s not your problem.']],
  ['Your friend scored better on a test. You…', ['Say “It’s luck!” but feel jealous inside.', 'Say “Slay queen! Let’s treat you today!”', 'Say nothing. Meh.']],
];

const QRES: Record<string, [string, string]> = {
  A: ['Hmm, Friendship Zoneship Alert!', 'You care, but sometimes feelings slip through. Try being more aware of how your actions affect others.'],
  B: ['You’re a Friendship Queen! 👑', 'Loyal, honest, kind. Keep slaying it with your warmth.'],
  C: ['Time for a Friendship Glow-Up!', 'You might be protecting yourself, but it’s okay to open up and grow. Friends aren’t mind-readers!'],
};

interface StoryWidgetProps {
  kind: string;
  store: BookState;
  onUpdateStore: (updater: (prev: BookState) => BookState) => void;
  onGo: (target: string) => void;
}

export function StoryWidget({ kind, store, onUpdateStore, onGo }: StoryWidgetProps) {
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [breathText, setBreathText] = useState('Ready?');
  const [breathSub, setBreathSub] = useState('tap start');
  const [breathBig, setBreathBig] = useState(false);
  const [breathRunning, setBreathRunning] = useState(false);

  const [hzActive, setHzActive] = useState(false);
  const hzStopRef = useRef<(() => void) | null>(null);

  const [newBubbleWord, setNewBubbleWord] = useState('');

  useEffect(() => {
    return () => {
      hzStopRef.current?.();
    };
  }, []);

  if (kind === 'moodmeter') {
    return (
      <div className="wid">
        <h4>Gigi&apos;s Mood Meter</h4>
        <p>Which colour matches you right now? Tap one.</p>
        <div className="meter">
          {MOODS.map(([m, c, n]) => (
            <button
              key={m}
              type="button"
              style={{ background: c, color: c }}
              aria-pressed={selectedMood === m}
              onClick={() => {
                setSelectedMood(m);
                soundEngine.unlock();
                soundEngine.chime(700);
              }}
            >
              <span style={{ color: '#fff' }}>{m}</span>
              <span style={{ color: '#fff', opacity: 0.8 }}>{n}</span>
            </button>
          ))}
        </div>
        <div className="msg" aria-live="polite">
          {selectedMood ? MOOD_MSG[selectedMood] : ''}
        </div>
      </div>
    );
  }

  if (kind === 'try-color') {
    return (
      <div className="wid">
        <h4>Try it: Color My Mood</h4>
        <p>Colour your day in four slices and make a mood card. It is saved privately in your profile.</p>
        <button type="button" className="btn pink" onClick={() => onGo('mood' as ActivityId)}>
          Open the activity
        </button>
      </div>
    );
  }

  if (kind === 'breath') {
    const startBreathe = async () => {
      if (breathRunning) return;
      soundEngine.unlock();
      setBreathRunning(true);
      const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
      for (let round = 1; round <= 3; round++) {
        setBreathText('Breathe in…');
        setBreathSub(`round ${round} of 3`);
        setBreathBig(true);
        soundEngine.tone(330, 3.8, 'sine', 0.03, 0, 440);
        await wait(4000);
        setBreathText('Hold…');
        await wait(4000);
        setBreathText('Breathe out…');
        setBreathBig(false);
        soundEngine.tone(440, 3.8, 'sine', 0.025, 0, 294);
        await wait(4000);
      }
      setBreathText('Calm.');
      setBreathSub('nice job');
      soundEngine.chime(660);
      setBreathRunning(false);
    };

    return (
      <div className="wid">
        <h4>Breathe with Gigi · 4-4-4</h4>
        <p>Follow the bubble. Breathe in as it grows, hold, then breathe out. Three rounds.</p>
        <div className="breath">
          <div className={`orb${breathBig ? ' big' : ''}`} aria-live="polite">
            {breathText}
            <small>{breathSub}</small>
          </div>
          <button type="button" className="btn teal" disabled={breathRunning} onClick={() => void startBreathe()}>
            {breathRunning ? 'Breathing…' : 'Start'}
          </button>
        </div>
      </div>
    );
  }

  if (kind === 'hz') {
    const toggleHz = () => {
      if (hzActive) {
        hzStopRef.current?.();
        hzStopRef.current = null;
        setHzActive(false);
        return;
      }
      soundEngine.unlock();
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, ctx.currentTime);
        g.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 1.5);
        g.connect(ctx.destination);
        const o1 = ctx.createOscillator();
        const o2 = ctx.createOscillator();
        o1.frequency.value = 432;
        o2.frequency.value = 216;
        o1.connect(g);
        o2.connect(g);
        o1.start();
        o2.start();
        const autoStop = setTimeout(() => {
          stop();
        }, 30000);
        const stop = () => {
          clearTimeout(autoStop);
          try {
            g.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6);
            setTimeout(() => {
              try {
                o1.stop();
                o2.stop();
                void ctx.close();
              } catch { /* ignore */ }
            }, 700);
          } catch { /* ignore */ }
          setHzActive(false);
        };
        hzStopRef.current = stop;
        setHzActive(true);
      } catch {
        setHzActive(false);
      }
    };

    return (
      <div className="wid">
        <h4>Listen: 432 Hz calm tone</h4>
        <p>Put the volume low, close your eyes and listen for 30 seconds.</p>
        <div className={`hz${hzActive ? ' on' : ''}`}>
          <button type="button" className="btn teal" onClick={toggleHz}>
            {hzActive ? 'Stop' : 'Play'}
          </button>
          <div className="viz">
            {Array.from({ length: 14 }).map((_, i) => (
              <span key={i} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'quiz') {
    const ans = Array.isArray(store.quiz) ? (store.quiz as string[]) : [];
    const qIndex = Math.min(ans.length, 3);
    const completed = ans.length === 4 && ans.every(Boolean);

    if (completed) {
      const cnt: Record<string, number> = { A: 0, B: 0, C: 0 };
      ans.forEach((a) => {
        cnt[a] = (cnt[a] || 0) + 1;
      });
      const top = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0] || 'B';
      return (
        <div className="wid">
          <h4>Your result: Mostly {top}’s</h4>
          <div className="qres">
            <b>{QRES[top][0]}</b>
            <p>{QRES[top][1]}</p>
          </div>
          <p style={{ fontSize: '13.5px' }}>Your answers: {ans.join(' · ')}. Saved privately in your profile.</p>
          <button
            type="button"
            className="btn ghost"
            onClick={() => onUpdateStore((prev) => ({ ...prev, quiz: [] }))}
          >
            Take it again
          </button>
        </div>
      );
    }

    const [qt, opts] = QUIZ[qIndex];
    return (
      <div className="wid">
        <h4>Are You a Good Friend?</h4>
        <p>Question {qIndex + 1} of 4 · answer honestly, bestie. No one’s judging!</p>
        <div className="qq">{qt}</div>
        <div className="qopts">
          {opts.map((o, i) => {
            const letter = 'ABC'[i];
            return (
              <button
                key={letter}
                type="button"
                aria-pressed={ans[qIndex] === letter}
                onClick={() => {
                  soundEngine.unlock();
                  soundEngine.tone(600 + qIndex * 120, 0.15, 'sine', 0.04);
                  const next = ans.slice();
                  next[qIndex] = letter;
                  if (next.length === 4) soundEngine.chime();
                  onUpdateStore((prev) => ({ ...prev, quiz: next }));
                }}
              >
                <b className={`lt l${i}`}>{letter}</b>
                {o}
              </button>
            );
          })}
        </div>
        <div className="qdots">
          {QUIZ.map((_, i) => (
            <i key={i} className={`${ans[i] ? 'on' : ''}${i === qIndex ? ' cur' : ''}`} />
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'mybubble') {
    const words = Array.isArray(store.bubble)
      ? (store.bubble as string[])
      : ['My secrets', 'My feelings', 'My decisions', 'My body', 'My space'];

    const removeWord = (idx: number) => {
      soundEngine.unlock();
      soundEngine.pop();
      const next = words.filter((_, i) => i !== idx);
      onUpdateStore((prev) => ({ ...prev, bubble: next }));
    };

    const addWord = () => {
      const v = newBubbleWord.trim();
      if (!v || words.length >= 9) return;
      soundEngine.unlock();
      soundEngine.chime();
      setNewBubbleWord('');
      onUpdateStore((prev) => ({ ...prev, bubble: [...words, v] }));
    };

    return (
      <div className="wid">
        <h4>Build your bubble</h4>
        <p>Gigi&apos;s bubble holds the things that are hers to protect. Tap a word to remove it, or add your own.</p>
        <div className="bub">
          <div className="ring" />
          {words.map((w, i) => {
            const a = (i / words.length) * Math.PI * 2 - Math.PI / 2;
            const r = words.length > 1 ? 34 : 0;
            return (
              <button
                key={`${w}-${i}`}
                type="button"
                style={{ left: `${50 + r * Math.cos(a)}%`, top: `${50 + r * Math.sin(a)}%` }}
                onClick={() => removeWord(i)}
              >
                {w}
              </button>
            );
          })}
          <span className="you">YOU</span>
        </div>
        <div className="addrow">
          <input
            type="text"
            maxLength={24}
            placeholder="My…"
            aria-label="Add to your bubble"
            value={newBubbleWord}
            onChange={(e) => setNewBubbleWord(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') addWord(); }}
          />
          <button type="button" className="btn" onClick={addWord}>
            Add
          </button>
        </div>
        <p style={{ fontSize: '13.5px', marginTop: '8px' }}>
          <b>Outside the bubble:</b> “You can ask. But I can say NO.”
        </p>
      </div>
    );
  }

  return null;
}
