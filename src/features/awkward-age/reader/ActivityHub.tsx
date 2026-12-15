'use client';

import React from 'react';
import { ACTIVITY_INFO, chLabel, CHS, getChMeta, ORD } from './bookData';
import type { ActivityId, BookState } from '../types';

const BADGE_NAMES: Record<ActivityId, string> = {
  storm: 'Storm calmer', mood: 'Mood artist', flags: 'Flag spotter', chat: 'Truth speaker',
  shield: 'Shield builder', phish: 'Phish spotter', passport: 'Planet explorer', glowkit: 'Glow-up pro',
  cycle: 'Cycle star', crown: 'Ovulene era', kit: 'Kit ready', mythjar: 'Taboo breaker',
  decoder: 'Body listener', diary: 'Cycle tracker', cooker: 'Steam master', mirror: 'Self-worth star',
  circle: 'Circle keeper', court: 'Courage keeper', letter: 'Letter sealed', recap: 'Glow-up graduate',
};

interface ActivityHubProps {
  chapterNum: number;
  store: BookState;
  onGo: (target: string) => void;
}

export function ActivityHub({ chapterNum, store, onGo }: ActivityHubProps) {
  const c = getChMeta(chapterNum);
  const pages = ORD[chapterNum] || [];
  const read = store.read || {};
  const done = store.done || {};
  const readAll = pages.length > 0 && pages.every((p) => read[p]);
  const nextCh = CHS.find((x) => x.n === chapterNum + 1);
  const resumePage = store.pageOf?.[String(chapterNum)] || pages[0] || 1;

  return (
    <section className="screen">
      <button type="button" className="back" onClick={() => onGo(`c${chapterNum}`)}>
        ← {chLabel(chapterNum)}
      </button>
      <div className="panel" style={{ position: 'relative', overflow: 'hidden' }}>
        <h2>{readAll ? `You finished ${chLabel(chapterNum)}!` : `${chLabel(chapterNum)} activities`}</h2>
        <p className="lead">
          {readAll
            ? c.doneMsg || 'Now try what Gigi learned.'
            : `Two activities built from “${c.title}”. They work best after reading the chapter.`}{' '}
          Everything you make is saved privately in your profile.
        </p>

        <div className="cards">
          {c.acts.map((k) => {
            const info = ACTIVITY_INFO[k];
            const isDone = Boolean(done[k]);
            return (
              <button
                key={k}
                type="button"
                className={`acard${isDone ? ' done' : ''}`}
                onClick={() => onGo(k)}
              >
                <span className="tag">{isDone ? 'Done ✓' : info.mins}</span>
                <div
                  className="art"
                  style={{ background: info.bg, display: info.art ? undefined : 'grid', placeItems: info.art ? undefined : 'center' }}
                >
                  {info.art ? (
                    <img
                      src={info.art}
                      alt=""
                      style={{ position: 'absolute', right: '6%', bottom: '-30%', height: '150%' }}
                    />
                  ) : (
                    <span className="text-4xl">✨</span>
                  )}
                </div>
                <h3>{info.title}</h3>
                <p>{info.desc}</p>
              </button>
            );
          })}
        </div>

        <h3 className="th" style={{ marginTop: '22px' }}>
          Your badges
        </h3>
        <div className="bgrid hubb">
          <div className={`bdg${readAll ? ' got' : ''}`}>
            <span className="bi">{readAll ? '⭐' : '🔒'}</span>
            <b>{c.title} reader</b>
            <small>{readAll ? 'Earned' : 'Not yet'}</small>
          </div>
          {c.acts.map((k) => {
            const got = Boolean(done[k]);
            return (
              <div key={k} className={`bdg${got ? ' got' : ''}`}>
                <span className="bi">{got ? '⭐' : '🔒'}</span>
                <b>{BADGE_NAMES[k] || k}</b>
                <small>{got ? 'Earned' : 'Not yet'}</small>
              </div>
            );
          })}
        </div>

        <p style={{ marginTop: '18px' }} className="flex flex-wrap gap-2">
          <button type="button" className="btn ghost" onClick={() => onGo(`p-${resumePage}`)}>
            Back to the book
          </button>
          {nextCh && (
            <button
              type="button"
              className="btn"
              onClick={() => onGo(nextCh.kind === 'back' ? `p-${nextCh.r[0]}` : `c${nextCh.n}`)}
            >
              Next: {nextCh.label || `Chapter ${nextCh.n}`} →
            </button>
          )}
        </p>
      </div>
    </section>
  );
}
