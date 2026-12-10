/* The book's page shell. mountBook() writes it into the root element, so React never has to reconcile the engine's DOM. */
export const SHELL = `<div id="app">
  <canvas id="sky" aria-hidden="true"></canvas>
  <header class="hud">
    <button class="hb" id="bMap" aria-label="Bubble Map and all pages"><svg viewBox="0 0 24 24"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/></svg></button>
    <div class="ttl"><b id="bkName">My Body, My Bubble</b><span id="pgName"></span><div class="dots" id="dots" aria-hidden="true"></div></div>
    <span class="starN" id="starN" aria-label="Stars earned"></span>
    <button class="hb" id="bStick" aria-label="My sticker book"><svg viewBox="0 0 24 24"><path d="M5 3h10l4 4v14H5z"/><path d="M15 3v4h4"/><circle cx="11" cy="13" r="3.2"/></svg><i id="stickN"></i></button>
    <button class="hb grown" id="bGrown" aria-label="Grown-ups corner"><svg viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 018 0v3"/></svg></button>
  </header>
  <main id="stage" aria-live="off"></main>
  <nav class="ctl">
    <button class="cb" id="bPrev" aria-label="Previous page"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
    <button class="cb big" id="bPlay" aria-label="Read to me"><svg class="i-play" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg><svg class="i-pause" viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg></button>
    <button class="cb" id="bNext" aria-label="Next page"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>
  </nav>
  <button id="buddy" aria-label="My bubble friend" hidden></button>
  <div id="ov"></div>
  <canvas id="fx" aria-hidden="true"></canvas>
</div>`;
