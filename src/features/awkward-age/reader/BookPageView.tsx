'use client';

import React from 'react';
import { ACTIVITIES, BOOK_ASSET_BASE } from '../catalog';
import {
  ACTLINK,
  chOf,
  FONT_K,
  glKey,
  HOT,
  LINKS,
  ORD,
  PH,
  PW,
  type BookPageData,
} from './bookData';

interface BookPageViewProps {
  page: BookPageData;
  width: number;
  highlightedWordId: number | null;
  onWordClick: (wordText: string, anchorEl: HTMLElement) => void;
  onGo: (target: string) => void;
  onOpenWidget: (kind: string) => void;
}

export function BookPageView({
  page,
  width,
  highlightedWordId,
  onWordClick,
  onGo,
  onOpenWidget,
}: BookPageViewProps) {
  const P = page.id;

  if (page.custom === 'community') {
    return (
      <div className="bpage cpage" data-p={P} style={{ '--pw': `${width}px` } as React.CSSProperties}>
        <div className="community">
          <span className="ck">Stay connected · @infano.care</span>
          <h2>The book ends, your circle stays.</h2>
          <p className="lead">
            You&apos;ve got questions, stories and wins ahead. Come hang out with girls like you and experts who actually listen.
          </p>
          <a className="igcard" href="https://www.instagram.com/infano.care/" target="_blank" rel="noopener noreferrer">
            <span className="iglogo" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4.2" />
                <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none" />
              </svg>
            </span>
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
            🏅 See my badges &amp; keepsakes
          </button>
          <p className="small">
            Every badge, mood card and keepsake you made is saved privately in your Infano.Care account.
          </p>
        </div>
      </div>
    );
  }

  const chapterNum = chOf(P);
  const pageIndexInChapter = (ORD[chapterNum] || []).indexOf(P) + 1;

  return (
    <div
      className="bpage"
      data-p={P}
      style={{ '--pw': `${width}px` } as React.CSSProperties}
    >
      <img className="bg" src={`${BOOK_ASSET_BASE}/art/p${P}_bg.webp`} alt="" />
      {page.layers?.map((l, idx) => (
        <img
          key={idx}
          className="lyr"
          src={`${BOOK_ASSET_BASE}/art/p${P}_ill.webp`}
          style={{
            left: `${(l.box[0] / PW) * 100}%`,
            top: `${(l.box[1] / PH) * 100}%`,
            width: `${((l.box[2] - l.box[0]) / PW) * 100}%`,
            height: `${((l.box[3] - l.box[1]) / PH) * 100}%`,
          }}
          alt=""
        />
      ))}
      <div className="fx" />
      {page.cuts?.map((c) => (
        <img
          key={c.name}
          className="lyr cut"
          data-cut={c.name}
          src={`${BOOK_ASSET_BASE}/art/p${P}_${c.name}.webp`}
          style={{
            left: `${(c.box[0] / PW) * 100}%`,
            top: `${(c.box[1] / PH) * 100}%`,
            width: `${((c.box[2] - c.box[0]) / PW) * 100}%`,
            height: `${((c.box[3] - c.box[1]) / PH) * 100}%`,
            zIndex: 4,
            transformOrigin: '50% 80%',
          }}
          alt=""
        />
      ))}
      {page.words?.map((w, i) => {
        const [t, x, y, s, f, wt, it, col] = w;
        const g = glKey(t);
        const isHighlighted = highlightedWordId === i;
        return (
          <span
            key={i}
            className={`bw f-${f}${g ? ' gl' : ''}${isHighlighted ? ' on' : ''}`}
            data-w={i}
            data-g={g ?? undefined}
            style={{
              left: `${(x / PW) * 100}%`,
              top: `${((y - (FONT_K[f] || 0.888) * s) / PH) * 100}%`,
              fontSize: `${(s / PW) * 100}cqw`,
              color: col,
              fontWeight: wt,
              fontStyle: it ? 'italic' : 'normal',
            }}
            onClick={(e) => {
              e.stopPropagation();
              onWordClick(t, e.currentTarget);
            }}
          >
            {t}
          </span>
        );
      })}
      {(LINKS[P] || []).map(([url, x0, y0, x1, y1, lab, ly], idx) => (
        <React.Fragment key={idx}>
          <a
            className="qrlink"
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={lab}
            title={lab}
            style={{
              left: `${(x0 / PW) * 100}%`,
              top: `${(y0 / PH) * 100}%`,
              width: `${((x1 - x0) / PW) * 100}%`,
              height: `${((y1 - y0) / PH) * 100}%`,
            }}
          />
          <a
            className="hot go qrlab"
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              left: `${((x0 + x1) / 2 / PW) * 100}%`,
              top: `${((ly || y1 + 16) / PH) * 100}%`,
            }}
          >
            {lab} ↗
          </a>
        </React.Fragment>
      ))}
      <div className="fx fxtop" />
      {(HOT[P] || []).map(([k, x, y, label]) => (
        <button
          key={k}
          type="button"
          className="hot"
          style={{ left: `${(x / PW) * 100}%`, top: `${(y / PH) * 100}%` }}
          onClick={(e) => {
            e.stopPropagation();
            if (k === 'try-color') onGo('mood');
            else onOpenWidget(k);
          }}
        >
          {label}
        </button>
      ))}
      {ACTLINK[P] && (
        <button
          type="button"
          className="hot go"
          style={{ left: '50%', top: '95.5%' }}
          onClick={(e) => {
            e.stopPropagation();
            onGo(ACTLINK[P]);
          }}
        >
          ✨ Try it: {ACTIVITIES[ACTLINK[P]] || ACTLINK[P]}
        </button>
      )}
      {chapterNum >= 1 && chapterNum <= 2 && <span className="folio">{pageIndexInChapter}</span>}
    </div>
  );
}
