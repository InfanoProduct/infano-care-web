'use client';

import React, { useState } from 'react';
import { ACTIVITIES, BOOK_ASSET_BASE } from '../catalog';
import {
  ACTLINK,
  ACTIVITY_INFO,
  FONT_K,
  glKey,
  STORY_CH,
  type BookPageData,
  type BookWord,
  type ChapterJson,
} from './bookData';
import { BookPageView } from './BookPageView';
import { StoryWidget } from './StoryWidgets';
import { soundEngine } from './sound';
import type { BookState } from '../types';

const BT: Record<string, string> = {
  h1: 's-h1', h2: 's-h2', h3: 's-h3', kicker: 's-kicker', sub: 's-sub',
  p: 's-p', q: 's-q', li: 's-li', note: 's-note', bubble: 's-bubble',
  blank: 's-blank', diary: 's-diary', boxh: 's-boxh', tip: 's-tip',
  glowh: 's-glowh', glow: 's-glow', step: 's-step', chips: 'chips',
  opt: 's-opt', ans: 's-ans', tl: 's-tl', text: 's-text',
};

interface StoryPageViewProps {
  page: BookPageData;
  chapterData: ChapterJson | null;
  store: BookState;
  fontSize: number;
  highlightedWordId: number | null;
  onWordClick: (wordText: string, anchorEl: HTMLElement) => void;
  onUpdateStore: (updater: (prev: BookState) => BookState) => void;
  onGo: (target: string) => void;
  onOpenWidget: (kind: string) => void;
}

export function StoryPageView({
  page,
  chapterData,
  store,
  fontSize,
  highlightedWordId,
  onWordClick,
  onUpdateStore,
  onGo,
  onOpenWidget,
}: StoryPageViewProps) {
  const P = page.id;
  const [roleplayPick, setRoleplayPick] = useState<string | null>(null);

  if (page.custom === 'community') {
    return (
      <article className="story cpage-story" data-p={P} style={{ '--fs': `${fontSize}px` } as React.CSSProperties}>
        <div className="community">
          <span className="ck">Stay connected · @infano.care</span>
          <h2>The book ends, your circle stays.</h2>
          <p className="lead">
            You&apos;ve got questions, stories and wins ahead. Come hang out with girls like you and experts who actually listen.
          </p>
          <a className="igcard" href="https://www.instagram.com/infano.care/" target="_blank" rel="noopener noreferrer">
            <span>
              <b>@infano.care on Instagram</b>
              <small>Reels, myth-busters, Gigi moments &amp; real talk</small>
            </span>
            <span className="arr">↗</span>
          </a>
          <div className="clinks">
            <a href="https://infano.care/the-support-circle" target="_blank" rel="noopener noreferrer">
              <b>Support Circle</b>
              <small>Ask questions, join teen circles</small>
            </a>
            <a href="https://infano.care/adolescentProgram/" target="_blank" rel="noopener noreferrer">
              <b>Girlhood Course</b>
              <small>Go deeper with video lessons</small>
            </a>
            <a href="https://infano.care/" target="_blank" rel="noopener noreferrer">
              <b>Infano.Care</b>
              <small>Tools, guides &amp; parent space</small>
            </a>
          </div>
          <button type="button" className="btn" onClick={() => onGo('profile')}>
            🏅 See my badges
          </button>
        </div>
      </article>
    );
  }

  if (page.mode === 'fixed') {
    return (
      <article className="story fixed" data-p={P} style={{ '--fs': `${fontSize}px` } as React.CSSProperties}>
        <BookPageView
          page={page}
          width={560}
          highlightedWordId={highlightedWordId}
          onWordClick={onWordClick}
          onGo={onGo}
          onOpenWidget={onOpenWidget}
        />
      </article>
    );
  }

  // Collect overlay words per image key
  const ov: Record<string, number[]> = {};
  for (const b of page.blocks || []) {
    if (b.t === 'ov' && b.img) {
      ov[b.img] = [...(ov[b.img] || []), ...b.w.map((x) => x[0])];
    }
  }

  // Find expected answer letter for roleplay blocks
  let correctRoleplayLetter = '';
  for (const b of page.blocks || []) {
    if (b.t === 'ans') {
      const txt = b.w.map(([i]) => page.words[i]?.[0] || '').join(' ');
      const m = txt.match(/Response:\s*([ABC])/);
      if (m) correctRoleplayLetter = m[1];
    }
  }

  const renderWordSpan = (i: number, w: BookWord, styled: boolean) => {
    const [t, , , , f, wt, it, col] = w;
    const g = glKey(t);
    const isHl = highlightedWordId === i;
    return (
      <span
        key={i}
        className={`w${g ? ' gl' : ''}${isHl ? ' on' : ''}`}
        data-w={i}
        data-g={g ?? undefined}
        style={
          styled
            ? {
                color: col && col !== '#232528' ? col : undefined,
                fontWeight: wt >= 700 ? wt : undefined,
                fontStyle: it ? 'italic' : undefined,
                fontFamily: f === 't' ? 'Tinos,serif' : f === 'p' ? 'Poppins,sans-serif' : undefined,
              }
            : undefined
        }
        onClick={(e) => {
          e.stopPropagation();
          onWordClick(t, e.currentTarget);
        }}
      >
        {t}
      </span>
    );
  };

  return (
    <article className="story" data-p={P} style={{ '--fs': `${fontSize}px` } as React.CSSProperties}>
      <div className="fx" />
      {(page.blocks || []).map((b, bIdx) => {
        if (b.t === 'img' && b.key) {
          const bx = page.imgs?.[b.key];
          if (!bx) return null;
          const W = bx[2] - bx[0];
          const H = bx[3] - bx[1];
          return (
            <figure key={bIdx} className="simg" data-box={JSON.stringify(bx)}>
              <img className="base" src={`${BOOK_ASSET_BASE}/art/p${P}_s${b.key}.webp`} alt="" loading="lazy" />
              {page.cuts?.map((c) => {
                const cb = c.box;
                if (cb[0] >= bx[0] - 1 && cb[2] <= bx[2] + 1 && cb[1] >= bx[1] - 1 && cb[3] <= bx[3] + 1) {
                  return (
                    <img
                      key={c.name}
                      className="lyr cut"
                      data-cut={c.name}
                      src={`${BOOK_ASSET_BASE}/art/p${P}_${c.name}.webp`}
                      style={{
                        left: `${((cb[0] - bx[0]) / W) * 100}%`,
                        top: `${((cb[1] - bx[1]) / H) * 100}%`,
                        width: `${((cb[2] - cb[0]) / W) * 100}%`,
                        height: `${((cb[3] - cb[1]) / H) * 100}%`,
                        transformOrigin: '50% 80%',
                      }}
                      alt=""
                    />
                  );
                }
                return null;
              })}
              {(ov[b.key] || []).map((i) => {
                const w = page.words[i];
                if (!w) return null;
                const [t, x, y, s, f, wt, it, col] = w;
                return (
                  <span
                    key={i}
                    className={`ow f-${f}${highlightedWordId === i ? ' on' : ''}`}
                    data-w={i}
                    style={{
                      left: `${((x - bx[0]) / W) * 100}%`,
                      top: `${((y - (FONT_K[f] || 0.888) * s - bx[1]) / H) * 100}%`,
                      fontSize: `${(s / W) * 100}cqw`,
                      color: col,
                      fontWeight: wt,
                      fontStyle: it ? 'italic' : 'normal',
                    }}
                  >
                    {t}
                  </span>
                );
              })}
              <div className="fx" />
            </figure>
          );
        }

        if (b.t === 'w' && b.kind) {
          if (b.kind === 'scenes') return null;
          return (
            <StoryWidget
              key={bIdx}
              kind={b.kind}
              store={store}
              onUpdateStore={onUpdateStore}
              onGo={onGo}
            />
          );
        }

        if (b.t === 'deco' || b.t === 'ov') return null;

        const cls = BT[b.t] || 's-p';
        const styled = !['h1', 'h2', 'h3', 'kicker', 'sub', 'boxh', 'glowh'].includes(b.t);
        const wordsContent = b.w.map(([i, g], k) => {
          const w = page.words[i];
          if (!w) return null;
          if (b.t === 'opt' && k === 0) {
            return (
              <b key={i} className="lt" data-w={i}>
                {w[0]}
              </b>
            );
          }
          const needSpace = k > 0 && !g && b.t !== 'chips' && !(b.t === 'opt' && k === 1);
          return (
            <React.Fragment key={i}>
              {needSpace ? ' ' : ''}
              {renderWordSpan(i, w, styled)}
            </React.Fragment>
          );
        });

        if (b.t === 'opt') {
          const letter = page.words[b.w[0]?.[0]]?.[0] || '';
          const picked = roleplayPick === letter;
          const isGood = letter === correctRoleplayLetter;
          return (
            <button
              key={bIdx}
              type="button"
              className={`${cls}${picked ? ` pick ${isGood ? 'good' : 'meh'}` : ''}`}
              onClick={() => {
                setRoleplayPick(letter);
                soundEngine.unlock();
                if (isGood) soundEngine.chime(880);
                else soundEngine.tone(440, 0.2, 'sine', 0.03);
              }}
            >
              {wordsContent[0]}
              <span>{wordsContent.slice(1)}</span>
            </button>
          );
        }

        if (b.t === 'ans') {
          const isOpen = Boolean(roleplayPick);
          const isGood = roleplayPick === correctRoleplayLetter;
          return (
            <div key={bIdx} className={`s-ans${isOpen ? ' open' : ''}`}>
              <span className="hint">
                {isOpen ? (isGood ? 'Great choice!' : 'Good try. Here is what helps most:') : 'Tap the answer you would choose.'}
              </span>
              <div className="rev">{wordsContent}</div>
            </div>
          );
        }

        const whoName = b.who && b.t === 'q' ? chapterData?.voices?.[b.who]?.name : undefined;

        if (b.t === 'h1') return <h1 key={bIdx} className={cls}>{wordsContent}</h1>;
        if (b.t === 'h2') return <h2 key={bIdx} className={cls}>{wordsContent}</h2>;
        if (b.t === 'h3') return <h3 key={bIdx} className={cls}>{wordsContent}</h3>;
        if (b.t === 'p' || b.t === 'li') {
          return (
            <p key={bIdx} className={cls}>
              {wordsContent}
            </p>
          );
        }

        return (
          <div
            key={bIdx}
            className={cls}
            data-who={b.who || undefined}
            data-c={b.c || undefined}
          >
            {whoName && <span className="who">{whoName}</span>}
            {b.t === 'step' && <b className="n">{b.n}</b>}
            {b.t === 'tl' && (
              <>
                <span className="dot" />
                <b className="tlname">{b.c === 'g' ? 'GREEN' : b.c === 'y' ? 'YELLOW' : 'RED'}</b>
              </>
            )}
            {b.t === 'step' || b.t === 'tl' ? <span>{wordsContent}</span> : wordsContent}
          </div>
        );
      })}

      {P === 7 && (
        <div className="s-chjump">
          {STORY_CH.map((c) => (
            <button key={c.n} type="button" className="btn ghost" onClick={() => onGo(`c${c.n}`)}>
              {c.n <= 9 ? `${c.n}. ` : ''}
              {c.title}
            </button>
          ))}
        </div>
      )}

      {ACTLINK[P] && (
        <div className="wid trylink">
          <h4>✨ Try it: {ACTIVITIES[ACTLINK[P]] || ACTLINK[P]}</h4>
          <p>{ACTIVITY_INFO[ACTLINK[P]]?.desc}</p>
          <button type="button" className="btn pink" onClick={() => onGo(ACTLINK[P])}>
            Open the activity
          </button>
        </div>
      )}
    </article>
  );
}
