/* eslint-disable */
/* The Awkward Age · platform bridge
   One small layer between the reader and wherever a reader's progress lives.
   The book keeps ONE state object (reading position, pages read, activity answers, badges with dates).

   The config object (window.INFANO_BOOK) is read from:
     a) this window (book loaded directly in your page), or
     b) the parent window when the book runs in a SAME-ORIGIN iframe (this is what the Next.js
        <AwkwardAgeReader> component does: it sets window.INFANO_BOOK, then mounts the iframe).

   window.INFANO_BOOK = {
     user: {id: 'u_123', name: 'Ananya'},   // optional; shown on the profile and last page
     state: {...} | null,                    // the reader's saved state ({} for a new reader)
     onSave(state) {},                       // debounced 1.5 s, flushed when the reader closes
     onEvent(e) {},                          // badge_earned, activity_completed, chapter_completed, book_completed
     onExit() {}, exitLabel: 'Back',         // shows a back button in the book's top bar
     team: false                             // hide the review-only "Team" button (default when connected)
   };

   Cross-origin iframe: load index.html?embed=https://your.origin and use postMessage
   (book → parent: awk:ready, awk:state, awk:event, awk:exit; parent → book: awk:load {state, user}).
   With no config at all, everything stays in this browser (localStorage), as in the prototype. */
(function () {
  let cfg = window.INFANO_BOOK, fromParent = false;
  if (!cfg) try { if (window.parent !== window && window.parent.INFANO_BOOK) { cfg = window.parent.INFANO_BOOK; fromParent = true } } catch (e) {}
  const connected = !!cfg;
  cfg = cfg || {};
  let embedOrigin = cfg.parentOrigin || null;
  try { const q = new URLSearchParams(location.search).get('embed'); if (q) embedOrigin = new URL(q).origin } catch (e) {}
  if (fromParent) embedOrigin = null; // same-origin parent: talk through cfg callbacks, not messages
  const post = msg => { if (embedOrigin && window.parent !== window) try { window.parent.postMessage(Object.assign({source: 'awk-book'}, msg), embedOrigin) } catch (e) {} };
  let user = cfg.user || null;
  if (!user) try { user = JSON.parse(sessionStorage.getItem('awk-user') || 'null') } catch (e) {}
  const KEY = user && user.id ? 'awk-book:' + user.id : 'awk-book'; // never mix two readers on one shared device
  const clone = o => JSON.parse(JSON.stringify(o));
  let timer = 0, last = null, pending = false;
  const flush = () => { if (!pending) return; pending = false; clearTimeout(timer); const s = clone(last); try { cfg.onSave && cfg.onSave(s) } catch (e) { console.warn(e) } post({type: 'awk:state', state: s}) };
  const B = window.BookBridge = {
    user, connected,
    load() {
      if (cfg.state && typeof cfg.state === 'object') return clone(cfg.state);
      try { return JSON.parse(localStorage.getItem(KEY) || (KEY === 'awk-book' ? localStorage.getItem('awk-ch1') : null) || '{}') } catch (e) { return {} }
    },
    save(state) {
      try { localStorage.setItem(KEY, JSON.stringify(state)) } catch (e) {}
      last = state; pending = true; clearTimeout(timer); timer = setTimeout(flush, 1500);
    },
    emit(type, data) {
      const ev = Object.assign({type, at: new Date().toISOString(), user: user && user.id || null}, data);
      try { cfg.onEvent && cfg.onEvent(clone(ev)) } catch (e) { console.warn(e) }
      post({type: 'awk:event', event: ev});
      try { window.dispatchEvent(new CustomEvent('awk:event', {detail: ev})) } catch (e) {}
    },
    exit() { flush(); if (cfg.onExit) cfg.onExit(); else post({type: 'awk:exit'}) },
    openBadges() { flush(); if (cfg.onOpenBadges) { cfg.onOpenBadges(); return true } return false }
  };
  addEventListener('message', e => {
    if (!embedOrigin || e.origin !== embedOrigin || !e.data || e.data.type !== 'awk:load') return;
    try { if (e.data.user) sessionStorage.setItem('awk-user', JSON.stringify(e.data.user)); const k = e.data.user && e.data.user.id ? 'awk-book:' + e.data.user.id : KEY; if (e.data.state) localStorage.setItem(k, JSON.stringify(e.data.state)) } catch (er) {}
    location.reload();
  });
  addEventListener('pagehide', flush);
  addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush() });
  // platform chrome: a back button, and no review-only Team button
  const chrome = () => {
    const top = document.querySelector('.top'); if (!top) return;
    if ((cfg.onExit || embedOrigin) && !document.getElementById('exitbook')) {
      const b = document.createElement('button'); b.className = 'ib'; b.id = 'exitbook';
      const lab = cfg.exitLabel || 'Back to Infano.Care'; b.title = lab; b.setAttribute('aria-label', lab);
      b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
      b.addEventListener('click', () => B.exit()); top.insertBefore(b, top.firstChild);
    }
    if (connected && cfg.team !== true) { const t = document.getElementById('team'); if (t) t.style.display = 'none' }
  };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', chrome); else chrome();
  post({type: 'awk:ready'});
})();
