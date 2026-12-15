// Boot + input: mouse clicks on either twin, keyboard ring (arrows/Enter/
// Tab), H hint, M loupe, hold Space to flicker-compare, R restart, Esc map.
'use strict';
(function () {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const st = new TL.State();
  window.__GAME__ = st;
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  if (shot) TL.applyShot(st, shot);
  else st.screen = 'title';

  function fit() {
    const s = Math.min(window.innerWidth / TL.W, window.innerHeight / TL.H);
    canvas.style.width = Math.floor(TL.W * s) + 'px';
    canvas.style.height = Math.floor(TL.H * s) + 'px';
  }
  window.addEventListener('resize', fit); fit();
  canvas.focus();

  function toGame(ev) {
    const r = canvas.getBoundingClientRect();
    return { x: (ev.clientX - r.left) * TL.W / r.width, y: (ev.clientY - r.top) * TL.H / r.height };
  }
  function nowSec() { return st.frozenNow != null ? st.frozenNow : performance.now() / 1000; }
  function pressButton(id) {
    TL.audio.click();
    if (id === 'play') st.startLevel(Math.min(st.unlocked - 1, TL.LEVELS.length - 1));
    else if (id === 'map') st.screen = 'map';
    else if (id === 'back') st.screen = 'play';
    else if (id === 'hint') st.hint(nowSec());
    else if (id === 'loupe') st.loupe = !st.loupe;
    else if (id === 'sound') TL.audio.toggle();
    else if (id === 'next') st.startLevel(Math.min(st.levelIdx + 1, TL.LEVELS.length - 1));
    else if (id === 'replay') st.startLevel(st.levelIdx);
    else if (id.indexOf('level:') === 0) {
      const i = Number(id.slice(6));
      if (i < st.unlocked) st.startLevel(i);
    }
  }
  canvas.addEventListener('mousemove', ev => { st.mouse = toGame(ev); });
  canvas.addEventListener('mousedown', ev => {
    canvas.focus();
    const p = toGame(ev); st.mouse = p;
    for (const b of TL.buttons) {
      if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { pressButton(b.id); return; }
    }
    if (st.screen !== 'play' || st.won) return;
    const P = TL.PANEL;
    const side = p.x >= P.rightX ? 1 : 0;
    const ox = side === 0 ? P.leftX : P.rightX;
    if (p.x >= ox && p.x <= ox + P.w && p.y >= P.y && p.y <= P.y + P.h) {
      st.cursor = { x: p.x - ox, y: p.y - P.y, panel: side };
      st.clickAt(p.x - ox, p.y - P.y, nowSec());
    }
  });
  canvas.addEventListener('keydown', ev => {
    const k = ev.key;
    if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(k)) ev.preventDefault();
    if (k === ' ') { st.flicker = true; return; }
    if (k === 'h' || k === 'H') { if (st.screen === 'play') st.hint(nowSec()); return; }
    if (k === 'm' || k === 'M') { st.loupe = !st.loupe; return; }
    if (k === 'r' || k === 'R') { if (st.screen === 'play') st.startLevel(st.levelIdx); return; }
    if (k === 'Escape') { st.screen = st.screen === 'map' ? 'play' : 'map'; return; }
    if (st.screen === 'title' && (k === 'Enter' || k === ' ')) { pressButton('play'); return; }
    if (st.screen !== 'play') return;
    const step = ev.shiftKey ? 42 : 16, cur = st.cursor;
    if (k === 'ArrowLeft') cur.x = Math.max(8, cur.x - step);
    else if (k === 'ArrowRight') cur.x = Math.min(TL.PANEL.w - 8, cur.x + step);
    else if (k === 'ArrowUp') cur.y = Math.max(8, cur.y - step);
    else if (k === 'ArrowDown') cur.y = Math.min(TL.PANEL.h - 8, cur.y + step);
    else if (k === 'Tab') cur.panel = 1 - cur.panel;
    else if (k === 'Enter') st.clickAt(cur.x, cur.y, nowSec());
  });
  canvas.addEventListener('keyup', ev => { if (ev.key === ' ') st.flicker = false; });

  let frame = 0, last = performance.now();
  function loop(t) {
    const dt = Math.min(0.05, (t - last) / 1000); last = t; frame++;
    if (st.frozenNow == null) st.update(dt, t / 1000);
    TL.render(ctx, st, st.frozenNow != null ? 240 : frame, nowSec());
    if (st.frozenNow != null) window.__shotReady = true;
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  window.__GAME__.ready = true;
})();
